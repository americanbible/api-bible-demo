import { describe, expect, it } from "vitest";
import { toJsonLines, type JsonLimits } from "@/utils/jsonLines";

const roomy: JsonLimits = { maxArrayItems: 100, maxStringLength: 100 };

/** Each line as indented text, with its note (if any) after `//` */
const render = (value: unknown, limits: JsonLimits = roomy) =>
  toJsonLines(value, limits).map(
    ({ depth, tokens, note }) =>
      "  ".repeat(depth) +
      tokens.map((token) => token.text).join("") +
      (note ? ` // ${note}` : ""),
  );

describe("toJsonLines", () => {
  it("formats nested values like JSON.stringify with two-space indents", () => {
    const value = {
      id: "GEN.1",
      number: 1,
      canon: true,
      copyright: null,
      verses: [{ id: "GEN.1.1" }, { id: "GEN.1.2" }],
    };
    expect(render(value).join("\n")).toBe(JSON.stringify(value, null, 2));
  });

  it("writes empty lists and objects on one line", () => {
    expect(render({ a: [], b: {} })).toEqual([
      "{",
      '  "a": [],',
      '  "b": {}',
      "}",
    ]);
  });

  it("leaves out keys whose value is undefined, as JSON does", () => {
    expect(render({ a: 1, b: undefined })).toEqual(["{", '  "a": 1', "}"]);
  });

  it("marks each token with its kind, so the caller can color it", () => {
    const [line] = toJsonLines({ key: "text" }, roomy).slice(1, 2);
    expect(line.tokens).toEqual([
      { kind: "key", text: '"key"' },
      { kind: "punctuation", text: ": " },
      { kind: "string", text: '"text"' },
    ]);
    expect(
      toJsonLines([1, false, null], roomy)
        .slice(1, 4)
        .map((line) => line.tokens[0].kind),
    ).toEqual(["number", "boolean", "null"]);
  });

  it("shows the first items of a long list and counts the rest", () => {
    const limits = { ...roomy, maxArrayItems: 2 };
    expect(render([1, 2, 3, 4], limits)).toEqual([
      "[",
      "  1,",
      "  2",
      "   // 2 more items",
      "]",
    ]);
    expect(render([1, 2, 3], limits)).toContain("   // 1 more item");
  });

  it("writes large counts with thousands separators", () => {
    const limits = { maxArrayItems: 0, maxStringLength: 3 };
    expect(render(new Array(1235).fill(0), limits)).toContain(
      "   // 1,235 more items",
    );
    expect(render("x".repeat(1234), limits)).toEqual([
      '"xxx…" // 1,234 characters',
    ]);
  });

  it("cuts long strings short and gives their full length", () => {
    const limits = { ...roomy, maxStringLength: 5 };
    expect(render({ text: "In the beginning" }, limits)).toEqual([
      "{",
      '  "text": "In th…" // 16 characters',
      "}",
    ]);
    expect(render("short", limits)).toEqual(['"short"']);
  });

  it("puts a comma after every value but the last, shortened or not", () => {
    const limits = { ...roomy, maxStringLength: 5 };
    expect(
      render(
        { text: "In the beginning", verses: [1, undefined], last: 2 },
        limits,
      ),
    ).toEqual([
      "{",
      '  "text": "In th…", // 16 characters',
      '  "verses": [',
      "    1,",
      "    null",
      "  ],",
      '  "last": 2',
      "}",
    ]);
  });

  it("counts letters outside the Basic Multilingual Plane once and never splits them", () => {
    const limits = { ...roomy, maxStringLength: 2 };
    expect(render("𝔄𝔅𝔆", limits)).toEqual(['"𝔄𝔅…" // 3 characters']);
  });
});
