import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BibleLanguage } from "@/components/BibleLanguage";
import { ScriptureContent } from "@/components/ScriptureContent";

//Only the field these components read. The SDK's Bible type has more.
const bibleIn = (id: string, scriptCode: string, scriptDirection: string) =>
  ({ language: { id, name: "", scriptCode, scriptDirection } }) as Parameters<
    typeof BibleLanguage
  >[0]["bible"];

const hebrew = bibleIn("heb", "Hebr", "RTL");

describe("BibleLanguage", () => {
  it("marks its text with the Bible's language and direction", () => {
    expect(
      renderToStaticMarkup(
        <BibleLanguage bible={hebrew} className="font-semibold">
          בראשית
        </BibleLanguage>,
      ),
    ).toBe('<span lang="he" dir="rtl" class="font-semibold">בראשית</span>');
  });

  it("marks the language as unknown when the code isn't valid", () => {
    expect(
      renderToStaticMarkup(
        <BibleLanguage bible={bibleIn("", "", "")}>Genesis</BibleLanguage>,
      ),
    ).toBe('<span lang="" dir="auto">Genesis</span>');
  });
});

describe("ScriptureContent", () => {
  it("marks the Scripture with the Bible's language and direction", () => {
    const html = renderToStaticMarkup(
      <ScriptureContent bible={hebrew} content='<p class="p">בראשית</p>' />,
    );
    expect(html).toMatch(/^<div lang="he" dir="rtl" class="scripture-styles /);
    expect(html).toContain('<p class="p">בראשית</p>');
  });

  it("renders nothing for JSON content", () => {
    expect(
      renderToStaticMarkup(<ScriptureContent bible={hebrew} content={[]} />),
    ).toBe("");
  });
});
