import { describe, expect, it, vi } from "vitest";
import { resetSearch } from "@/components/explorer/RequestPanel";
import { contentParamSpec, searchParamSpec } from "@/utils/apiParams";

//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

describe("resetSearch", () => {
  it("keeps a search's query and nothing else", () => {
    const request = {
      sdkMethod: "search.search",
      path: "/bibles/{bibleId}/search",
      options: { query: "l?ve", limit: 25, sort: "canonical" },
    } as const;
    expect(resetSearch(request, { spec: searchParamSpec, errors: [] })).toBe(
      "?query=l%3Fve",
    );
  });

  it("is empty for a page that needs no parameter", () => {
    const request = {
      sdkMethod: "chapters.get",
      path: "/bibles/{bibleId}/chapters/{chapterId}",
      options: { contentType: "text" },
    } as const;
    expect(resetSearch(request, { spec: contentParamSpec, errors: [] })).toBe(
      "",
    );
  });
});
