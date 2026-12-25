import { QueryError, QueryParam } from "@/utils/readQuery";

const errorId = (name: string) => `query-${name}-error`;

const controlClasses =
  "min-h-11 w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 hover:border-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 aria-invalid:border-red-400";

type QueryControlProps = {
  id: string;
  /** The API's name for the parameter, used as the field's name in the page's URL */
  name: string;
  param: QueryParam;
  /** The value sent, or `undefined` if it wasn't */
  value?: string;
  /** Set when the page's URL gave a value the API wouldn't accept */
  error?: QueryError;
};

/**
 * A field for one query parameter in the request panel: a select for a boolean or a
 * fixed choice, and a text box for a number or text
 */
export const QueryControl = ({
  id,
  name,
  param,
  value,
  error,
}: QueryControlProps) => {
  const invalid = error
    ? { "aria-invalid": true, "aria-describedby": errorId(name) }
    : {};
  const apiDefault =
    param.type === "text" || param.type === "list"
      ? undefined
      : param.apiDefault?.toString();

  if (param.type === "boolean" || param.type === "choice") {
    const choices =
      param.type === "boolean" ? ["true", "false"] : param.choices;
    return (
      <select
        id={id}
        name={name}
        defaultValue={value ?? ""}
        className={controlClasses}
        {...invalid}
      >
        {/* Not sending a parameter leaves it to the API's default, shown in brackets.
            A sent value can be changed but not removed; Reset restores the page's own. */}
        {value === undefined && (
          <option value="">
            {apiDefault === undefined ? "not sent" : `not sent (${apiDefault})`}
          </option>
        )}
        {choices.map((choice) => (
          <option key={choice} value={choice}>
            {choice}
          </option>
        ))}
      </select>
    );
  }

  return (
    <input
      id={id}
      name={name}
      type="text"
      inputMode={param.type === "integer" ? "numeric" : undefined}
      //Shows the value sent, or else a rejected one so the reader can correct it
      defaultValue={value ?? error?.value ?? ""}
      placeholder={
        param.type === "text" || param.type === "list"
          ? param.example
          : apiDefault !== undefined
            ? `API default: ${apiDefault}`
            : undefined
      }
      maxLength={param.type === "text" ? param.maxLength : undefined}
      //QueryForm leaves a position out when another parameter changes
      data-position={
        param.type === "integer" && param.isPosition ? true : undefined
      }
      autoComplete="off"
      spellCheck={false}
      className={controlClasses}
      {...invalid}
    />
  );
};

/**
 * Lists the values in the page's URL that weren't sent, and why. It is an alert, so
 * screen readers announce it when a sent form brings it up.
 */
export const QueryErrors = ({ errors }: { errors: readonly QueryError[] }) => {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-400/60 bg-red-950/50 px-3 py-2.5 text-[0.8125rem] text-red-100"
    >
      <p className="font-semibold">
        {errors.length === 1
          ? "This value wasn’t sent:"
          : "These values weren’t sent:"}
      </p>
      <ul className="mt-1 flex flex-col gap-1">
        {errors.map(({ name, value, message }) => (
          <li key={name} id={errorId(name)}>
            <code className="font-mono">{name}</code> “{value}” {message}.
          </li>
        ))}
      </ul>
    </div>
  );
};
