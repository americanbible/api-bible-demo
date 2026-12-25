import type { BibleClient } from "@americanbible/api-bible-sdk";

/**
 * The API's base URL, which the SDK uses unless `createBibleClient` is given a `baseUrl`
 */
export const API_BASE_URL = "https://rest.api.bible/v1";

/**
 * An SDK method, written the way it is called on the client: `chapters.get`, `bibles.list`
 */
type SdkMethod = {
  [
    Resource in keyof BibleClient
  ]: `${Resource}.${keyof BibleClient[Resource] & string}`;
}[keyof BibleClient];

/**
 * Describes one call to API.Bible in enough detail to show it three ways: as the URL it
 * requests, as a curl command and as the SDK call that makes it.
 *
 * Pages write one of these next to their SDK call and pass it the same `options` object,
 * so the parameters shown are the ones sent. The method, path and path parameters are
 * written by hand; `tests/app/requests.test.ts` checks them against the call and the API
 * reference. The URL lists query parameters in the order of `options`; the SDK may send
 * them in another order, which doesn't change their meaning.
 */
export type ApiRequest = {
  /** The SDK method that makes this request */
  sdkMethod: SdkMethod;
  /** The endpoint's path, with `{name}` for each path parameter: `/bibles/{bibleId}` */
  path: string;
  /**
   * Each path parameter's value. List them in the order the SDK method takes them,
   * since the SDK snippet passes them in this order.
   */
  pathParams?: Record<string, string>;
  /** The options object passed to the SDK method, if any */
  options?: object;
};

type QueryValue = string | number | boolean | readonly string[];

/**
 * The options the SDK sends: it leaves out unset options and empty lists
 */
function sentOptions(options: object = {}): [string, QueryValue][] {
  //Every SDK option is text, a number, a boolean or a list of text. The SDK declares
  //some option types as interfaces, which can't be indexed by name, so `options` is
  //typed as `object` and its values are read as QueryValue here.
  const entries = Object.entries(options) as [string, QueryValue | undefined][];
  return entries.filter(
    (entry): entry is [string, QueryValue] =>
      entry[1] !== undefined &&
      !(typeof entry[1] === "object" && entry[1].length === 0),
  );
}

/**
 * The SDK sends its camelCase options as kebab-case query parameters,
 * so `includeVerseSpans` becomes `include-verse-spans`
 */
const toQueryName = (option: string) =>
  option.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * The SDK joins lists with commas and sends booleans and numbers as text
 */
const toQueryValue = (value: QueryValue) =>
  typeof value === "object" ? value.join(",") : String(value);

/**
 * The request's query parameters, as `[name, value]` pairs
 */
export function queryParams({ options }: ApiRequest): [string, string][] {
  return sentOptions(options).map(([option, value]) => [
    toQueryName(option),
    toQueryValue(value),
  ]);
}

/**
 * The endpoint's path with each `{name}` replaced by that path parameter's value
 */
function requestPath({ path, pathParams = {} }: ApiRequest): string {
  return path.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in pathParams ? encodeURIComponent(pathParams[name]) : placeholder,
  );
}

/**
 * The full URL the request is sent to
 */
export function requestUrl(request: ApiRequest): string {
  const url = new URL(API_BASE_URL + requestPath(request));
  for (const [name, value] of queryParams(request)) {
    url.searchParams.set(name, value);
  }
  return url.toString();
}

/**
 * The request as a curl command, reading the API key from an environment variable
 */
export function curlCommand(request: ApiRequest): string {
  return [
    `curl "${requestUrl(request)}" \\`,
    `  -H "api-key: $API_BIBLE_API_KEY"`,
  ].join("\n");
}

/**
 * The request as a call to the API.Bible JavaScript SDK
 */
export function sdkSnippet({
  sdkMethod,
  pathParams = {},
  options,
}: ApiRequest): string {
  const args = Object.values(pathParams).map((value) => JSON.stringify(value));
  const optionLines = sentOptions(options).map(
    ([option, value]) => `  ${option}: ${formatValue(value)},`,
  );
  if (optionLines.length > 0) {
    args.push(["{", ...optionLines, "}"].join("\n"));
  }

  return [
    `import { createBibleClient } from "@americanbible/api-bible-sdk";`,
    ``,
    `const client = createBibleClient({ apiKey: process.env.API_BIBLE_API_KEY });`,
    ``,
    `const response = await client.${sdkMethod}(${args.join(", ")});`,
  ].join("\n");
}

function formatValue(value: QueryValue): string {
  return typeof value === "object"
    ? `[${value.map((item) => JSON.stringify(item)).join(", ")}]`
    : JSON.stringify(value);
}
