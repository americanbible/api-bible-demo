import { isValidElement, ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { ParallelContent } from "@/components/ParallelContent";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";

type CardElement = ReactElement<{
  label: string;
  footer?: string;
  children: ReactElement<{ content: unknown; contentType?: string }>;
}>;

const cards = (data: object, contentType?: "html" | "text") =>
  ParallelContent({ data, contentType }) as CardElement[];

describe("ParallelContent", () => {
  it("shows nothing when the response has no parallels", () => {
    expect(cards({ id: "JHN.3.16", content: "" })).toEqual([]);
  });

  it("shows each parallel in a card of its own, with its copyright", () => {
    const shown = cards(
      {
        parallels: [
          { bibleId: "b1", content: "For God", copyright: "Public Domain" },
          { bibleId: "b2", content: "Denn also" },
        ],
      },
      "text",
    );

    expect(shown).toHaveLength(2);
    expect(shown.every((card) => isValidElement(card))).toBe(true);
    expect(shown.map((card) => card.type)).toEqual([ResultCard, ResultCard]);
    expect(shown.map((card) => card.props.label)).toEqual([
      "Parallel from b1",
      "Parallel from b2",
    ]);
    expect(shown.map((card) => card.props.footer)).toEqual([
      "Public Domain",
      undefined,
    ]);

    const content = shown[1].props.children;
    expect(content.type).toBe(ScriptureContent);
    expect(content.props).toEqual({
      content: "Denn also",
      contentType: "text",
    });
  });
});
