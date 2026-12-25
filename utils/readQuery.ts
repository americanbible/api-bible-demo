import { toQueryName } from "./apiRequest";

/**
 * A true/false query parameter
 */
export type BooleanParam = { type: "boolean"; apiDefault?: boolean };

/**
 * A query parameter that takes one of a fixed list of values
 */
export type ChoiceParam<Value extends string = string> = {
  type: "choice";
  choices: readonly Value[];
  apiDefault?: Value;
};

/**
 * A whole-number query parameter, from `min` to `max`
 */
export type IntegerParam = {
  type: "integer";
  min: number;
  max?: number;
  apiDefault?: number;
  /**
   * Set for a position in a list of results, such as `offset`. A change to any other
   * parameter gives a new list, so the request panel starts it from the beginning.
   */
  isPosition?: boolean;
};

/**
 * A text query parameter. `pattern` and `patternHint` say what text the API accepts.
 */
export type TextParam = {
  type: "text";
  maxLength: number;
  pattern?: RegExp;
  /** Says what `pattern` accepts, as the end of "range must …" */
  patternHint?: string;
  /** Shown as the placeholder of an empty text box */
  example?: string;
  /**
   * Set when the page needs it to make its request, such as search's `query`. Reset in
   * the request panel keeps it.
   */
  isRequired?: boolean;
};

/**
 * A list of IDs, written in the URL with commas between them, as the API takes it:
 * `?parallels=de4e12af7f28f599-01,9879dbb7cfe39e4d-01`. Each ID must match `itemPattern`.
 */
export type ListParam = {
  type: "list";
  maxItems: number;
  itemPattern: RegExp;
  /** Says what `itemPattern` accepts, as the end of "…, each made of …" */
  itemHint: string;
  /** Shown as the placeholder of an empty text box */
  example?: string;
};

export type QueryParam =
  BooleanParam | ChoiceParam | IntegerParam | TextParam | ListParam;

/**
 * The kind of parameter that fits an SDK option's type. The brackets stop TypeScript
 * from splitting `boolean` into `true` and `false`.
 */
type ParamFor<Value> = [Value] extends [readonly string[]]
  ? ListParam
  : [Value] extends [boolean]
    ? BooleanParam
    : [Value] extends [number]
      ? IntegerParam
      : [Value] extends [string]
        ? string extends Value
          ? TextParam
          : ChoiceParam<Value>
        : never;

/**
 * The query parameters a page lets readers change, keyed by SDK option name, in the
 * order the request panel lists them. Each is read from the page's URL under the
 * API's name for it: `contentType` from `?content-type=`.
 */
export type QuerySpec<Options> = {
  [Option in keyof Options]?: ParamFor<NonNullable<Options[Option]>>;
};

/**
 * A value in the page's URL that the API wouldn't accept, so it isn't sent
 */
export type QueryError = {
  /** The API's name for the parameter: `content-type` */
  name: string;
  /** The value given in the page's URL */
  value: string;
  /** What the API accepts: "must be html, json or text" */
  message: string;
};

/**
 * The parameters read from a page's URL
 */
export type Query<Options> = {
  spec: QuerySpec<Options>;
  /** Each parameter the URL sets to a value the API accepts. The rest are left out. */
  options: Partial<Options>;
  errors: QueryError[];
};

/**
 * A page's `searchParams`, as Next.js gives them
 */
export type PageSearchParams = Record<string, string | string[] | undefined>;

type Parsed =
  { value: boolean | number | string | string[] } | { error: string };

/**
 * Reads a page's query parameters from its URL and checks each against what the API
 * accepts. A missing or empty value is left out, so the page's own choice or the API's
 * default applies. When a value is given twice, the first is used.
 */
export function readQuery<Options>(
  spec: QuerySpec<Options>,
  searchParams: PageSearchParams,
): Query<Options> {
  const options: Record<string, boolean | number | string | string[]> = {};
  const errors: QueryError[] = [];

  for (const [option, param] of Object.entries(spec) as [
    string,
    QueryParam,
  ][]) {
    const name = toQueryName(option);
    const given = searchParams[name];
    const value = (Array.isArray(given) ? given[0] : given)?.trim();
    if (!value) {
      continue;
    }

    const parsed = parse(param, value);
    if ("error" in parsed) {
      errors.push({ name, value, message: parsed.error });
    } else {
      options[option] = parsed.value;
    }
  }

  return { spec, options: options as Partial<Options>, errors };
}

function parse(param: QueryParam, value: string): Parsed {
  switch (param.type) {
    case "boolean":
      return value === "true" || value === "false"
        ? { value: value === "true" }
        : { error: "must be true or false" };

    case "choice":
      return param.choices.includes(value)
        ? { value }
        : { error: `must be ${listOf(param.choices)}` };

    case "integer": {
      const number = Number(value);
      const inRange =
        /^-?\d+$/.test(value) &&
        Number.isSafeInteger(number) &&
        number >= param.min &&
        (param.max === undefined || number <= param.max);
      if (inRange) {
        return { value: number };
      }
      return {
        error:
          param.max === undefined
            ? `must be a whole number of at least ${param.min}`
            : `must be a whole number from ${param.min} to ${param.max}`,
      };
    }

    case "text":
      if (value.length > param.maxLength) {
        return { error: `must be at most ${param.maxLength} characters` };
      }
      if (param.pattern && !param.pattern.test(value)) {
        return {
          error: `must be ${param.patternHint ?? "in the right format"}`,
        };
      }
      return { value };

    case "list": {
      const items = value.split(",").map((item) => item.trim());
      if (items.length > param.maxItems) {
        return { error: `must have at most ${param.maxItems} IDs` };
      }
      if (!items.every((item) => param.itemPattern.test(item))) {
        return {
          error: `must be IDs separated by commas, each ${param.itemHint}`,
        };
      }
      return { value: items };
    }
  }
}

/**
 * "html, json or text"
 */
function listOf(values: readonly string[]): string {
  return values.length > 1
    ? `${values.slice(0, -1).join(", ")} or ${values.at(-1)}`
    : values.join("");
}

/**
 * The query string for a link to this page, or another page that reads the same
 * parameters, keeping the values the URL set: `?content-type=text`. `changes` replaces
 * some of them, such as the `offset` of the next page of results.
 */
export function queryString<Options>(
  query: Query<Options>,
  changes: Partial<Options> = {},
): string {
  const search = new URLSearchParams();
  const values = Object.entries({ ...query.options, ...changes }) as [
    string,
    unknown,
  ][];
  for (const [option, value] of values) {
    if (value !== undefined) {
      search.set(toQueryName(option), String(value));
    }
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}
