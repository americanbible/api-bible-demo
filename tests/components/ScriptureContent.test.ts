import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScriptureContent } from "@/components/ScriptureContent";

const render = (props: Parameters<typeof ScriptureContent>[0]) =>
  renderToStaticMarkup(createElement(ScriptureContent, props));

describe("ScriptureContent", () => {
  it("renders HTML with scripture-styles", () => {
    expect(render({ content: "<p>In the beginning</p>" })).toMatch(
      /^<div class="scripture-styles[^"]*"><p>In the beginning<\/p><\/div>$/,
    );
  });

  it("shows text as text", () => {
    const html = render({ content: "<b>1</b> In", contentType: "text" });
    expect(html).toContain("&lt;b&gt;1&lt;/b&gt; In");
  });

  it("points to the Response tab for JSON", () => {
    expect(render({ content: [], contentType: "json" })).toContain(
      "JSON content isn&#x27;t rendered here",
    );
  });

  it("renders nothing when there is no content", () => {
    expect(render({ content: undefined })).toBe("");
  });
});
