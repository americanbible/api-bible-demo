export type JsonTokenKind =
  "key" | "string" | "number" | "boolean" | "null" | "punctuation";

type JsonToken = { kind: JsonTokenKind; text: string };

/**
 * One line of formatted JSON. `note` says what was left out of the line, if anything.
 */
type JsonLine = { depth: number; tokens: JsonToken[]; note?: string };

export type JsonLimits = {
  /** Lists longer than this show their first items and a count of the rest */
  maxArrayItems: number;
  /** Strings longer than this are cut short and marked with their full length */
  maxStringLength: number;
};

const punctuation = (text: string): JsonToken => ({
  kind: "punctuation",
  text,
});

/**
 * Formats a value as JSON lines for display, shortening long strings and lists so a
 * large API response stays readable. Each line is a list of tokens, so the caller can
 * color keys, strings and numbers.
 */
export function toJsonLines(root: unknown, limits: JsonLimits): JsonLine[] {
  const lines: JsonLine[] = [];

  /**
   * Adds `value` to `lines`. `prefix` is written before it on its first line (an
   * object key), and `comma` says whether a comma follows it.
   */
  const write = (
    value: unknown,
    depth: number,
    prefix: JsonToken[],
    comma: boolean,
  ) => {
    const end = comma ? [punctuation(",")] : [];

    if (Array.isArray(value)) {
      const shown = value.slice(0, limits.maxArrayItems);
      const hidden = value.length - shown.length;
      if (value.length === 0) {
        lines.push({ depth, tokens: [...prefix, punctuation("[]"), ...end] });
        return;
      }
      lines.push({ depth, tokens: [...prefix, punctuation("[")] });
      shown.forEach((item, i) =>
        write(item, depth + 1, [], i < shown.length - 1),
      );
      if (hidden > 0) {
        lines.push({
          depth: depth + 1,
          tokens: [],
          note: `${hidden.toLocaleString("en-US")} more ${hidden === 1 ? "item" : "items"}`,
        });
      }
      lines.push({ depth, tokens: [punctuation("]"), ...end] });
      return;
    }

    if (value !== null && typeof value === "object") {
      const entries = Object.entries(value).filter(([, v]) => v !== undefined);
      if (entries.length === 0) {
        lines.push({ depth, tokens: [...prefix, punctuation("{}"), ...end] });
        return;
      }
      lines.push({ depth, tokens: [...prefix, punctuation("{")] });
      entries.forEach(([key, v], i) =>
        write(
          v,
          depth + 1,
          [{ kind: "key", text: JSON.stringify(key) }, punctuation(": ")],
          i < entries.length - 1,
        ),
      );
      lines.push({ depth, tokens: [punctuation("}"), ...end] });
      return;
    }

    //Array.from splits a string into characters, so letters outside the Basic
    //Multilingual Plane are counted once and never cut in half
    const characters = typeof value === "string" ? Array.from(value) : [];
    if (characters.length > limits.maxStringLength) {
      lines.push({
        depth,
        tokens: [
          ...prefix,
          {
            kind: "string",
            text: JSON.stringify(
              characters.slice(0, limits.maxStringLength).join("") + "…",
            ),
          },
          ...end,
        ],
        note: `${characters.length.toLocaleString("en-US")} characters`,
      });
      return;
    }

    lines.push({ depth, tokens: [...prefix, primitiveToken(value), ...end] });
  };

  write(root, 0, [], false);
  return lines;
}

function primitiveToken(value: unknown): JsonToken {
  switch (typeof value) {
    case "string":
      return { kind: "string", text: JSON.stringify(value) };
    case "number":
      return { kind: "number", text: String(value) };
    case "boolean":
      return { kind: "boolean", text: String(value) };
    default:
      return { kind: "null", text: "null" };
  }
}
