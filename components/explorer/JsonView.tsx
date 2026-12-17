import { JsonLimits, JsonTokenKind, toJsonLines } from "@/utils/jsonLines";

const tokenColors: Record<JsonTokenKind, string> = {
  key: "text-blue-300",
  string: "text-amber-200",
  number: "text-violet-300",
  boolean: "text-violet-300",
  null: "text-violet-300",
  punctuation: "text-slate-300",
};

const defaultLimits: JsonLimits = { maxArrayItems: 5, maxStringLength: 80 };

type JsonViewProps = {
  value: unknown;
  limits?: JsonLimits;
};

/**
 * Shows a value as colored, indented JSON. Long strings and lists are shortened, with a
 * note saying how much was left out.
 */
export const JsonView = ({ value, limits = defaultLimits }: JsonViewProps) => {
  return (
    <pre className="p-5 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap wrap-anywhere">
      <code>
        {toJsonLines(value, limits).map(({ depth, tokens, note }, i) => (
          <span key={i} className="block">
            {"  ".repeat(depth)}
            {tokens.map(({ kind, text }, j) => (
              <span key={j} className={tokenColors[kind]}>
                {text}
              </span>
            ))}
            {note && (
              <span className="text-slate-400">
                {tokens.length > 0 && " "}
                {`// ${note}`}
              </span>
            )}
          </span>
        ))}
      </code>
    </pre>
  );
};
