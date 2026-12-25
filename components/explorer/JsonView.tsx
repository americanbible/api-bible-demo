import { codeColors } from "@/utils/codeColors";
import { JsonLimits, JsonTokenKind, toJsonLines } from "@/utils/jsonLines";

/**
 * The same colors as the request's code (see utils/codeColors.ts): keys are colored like
 * properties, and values keep the text color
 */
const tokenColors: Record<JsonTokenKind, string> = {
  key: codeColors.property,
  string: codeColors.text,
  number: codeColors.text,
  boolean: codeColors.text,
  null: codeColors.text,
  punctuation: codeColors.text,
};

/** Keeps a large response readable */
export const shortLimits: JsonLimits = {
  maxArrayItems: 5,
  maxStringLength: 80,
};

/** Shows everything */
export const fullLimits: JsonLimits = {
  maxArrayItems: Infinity,
  maxStringLength: Infinity,
};

type JsonViewProps = {
  value: unknown;
  limits?: JsonLimits;
};

/**
 * Shows a value as colored, indented JSON. Long strings and lists are shortened, with a
 * note saying how much was left out.
 */
export const JsonView = ({ value, limits = shortLimits }: JsonViewProps) => {
  return (
    <pre className="p-5 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap wrap-anywhere">
      <code>
        {toJsonLines(value, limits).map(({ depth, tokens, note }, i) => (
          <span key={i} className="block">
            {"  ".repeat(depth)}
            {tokens.map(({ kind, text }, j) => (
              <span key={j} style={{ color: tokenColors[kind] }}>
                {text}
              </span>
            ))}
            {note && (
              <span style={{ color: codeColors.comment }}>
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
