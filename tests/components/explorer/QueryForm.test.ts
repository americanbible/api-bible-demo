import { describe, expect, it } from "vitest";
import { nextSearch, SentField } from "@/components/explorer/QueryForm";

const field = (
  name: string,
  value: string,
  changed = false,
  isPosition = false,
): SentField => ({ name, value, changed, isPosition });

const search = (fields: SentField[], current = "") =>
  nextSearch(fields, new URLSearchParams(current)).toString();

describe("nextSearch", () => {
  it("keeps only changed fields when the URL had none", () => {
    expect(
      search([
        field("content-type", "text", true),
        field("include-notes", "true"),
        field("include-titles", "true"),
      ]),
    ).toBe("content-type=text");
  });

  it("keeps the fields the URL already had", () => {
    expect(
      search(
        [field("content-type", "text"), field("include-notes", "false", true)],
        "content-type=text",
      ),
    ).toBe("content-type=text&include-notes=false");
  });

  it("leaves out empty fields, so choosing 'not sent' removes a parameter", () => {
    expect(search([field("sort", "", true)], "sort=canonical")).toBe("");
  });

  it("trims values", () => {
    expect(search([field("query", "  love ", true)])).toBe("query=love");
  });

  it("starts a changed search from its first result", () => {
    expect(
      search(
        [field("query", "Aaron", true), field("offset", "20", false, true)],
        "query=love&offset=20",
      ),
    ).toBe("query=Aaron");
  });

  it("keeps the position when nothing else changed", () => {
    expect(
      search(
        [field("query", "love"), field("offset", "20", false, true)],
        "query=love&offset=20",
      ),
    ).toBe("query=love&offset=20");
  });

  it("keeps a position the reader changed", () => {
    expect(
      search(
        [field("query", "Aaron", true), field("offset", "30", true, true)],
        "query=love&offset=20",
      ),
    ).toBe("query=Aaron&offset=30");
  });
});
