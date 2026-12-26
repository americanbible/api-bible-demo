import type { MouseEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  clearChanges,
  nextSearch,
  SentField,
} from "@/components/explorer/QueryForm";

const field = (name: string, value: string, changed = false): SentField => ({
  name,
  value,
  changed,
});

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
    expect(search([field("range", "  GEN.1 ", true)])).toBe("range=GEN.1");
  });

  it("leaves out parameters that aren't fields, so a search starts from its first result", () => {
    expect(
      search(
        [field("limit", "20", true), field("sort", "canonical")],
        "sort=canonical&offset=20",
      ),
    ).toBe("limit=20&sort=canonical");
  });
});

describe("clearChanges", () => {
  //A click on Reset's link inside a form, with only what clearChanges reads
  const click = (options: { button?: number; metaKey?: boolean } = {}) => {
    const reset = vi.fn();
    const event = {
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      ...options,
      currentTarget: { closest: () => ({ reset }) },
    } as unknown as MouseEvent<HTMLAnchorElement>;
    clearChanges(event);
    return reset;
  };

  it("resets the form, which a link to the URL already open wouldn't remount", () => {
    expect(click()).toHaveBeenCalledOnce();
  });

  it("leaves the form alone when the link opens in a new tab", () => {
    expect(click({ metaKey: true })).not.toHaveBeenCalled();
    expect(click({ button: 1 })).not.toHaveBeenCalled();
  });
});
