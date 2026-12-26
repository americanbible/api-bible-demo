import { BadRequestError } from "@americanbible/api-bible-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SearchResultsPage } from "@/app/bibles/[bibleId]/search/_components/SearchResultsPage";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { searchParamSpec } from "@/utils/apiParams";
import { readQuery } from "@/utils/readQuery";
import { panelProps, propsOf } from "../../../../panelProps";

const search = vi.hoisted(() => vi.fn());

vi.mock("@/utils/api", () => ({ client: { search: { search } } }));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

/** A keyword search's response with `count` verses of `total` */
const verses = (count: number, total: number) => ({
  data: {
    query: "Aaron",
    total,
    verses: Array.from({ length: count }, (_, i) => ({
      id: `EXO.4.${i + 1}`,
      reference: `Exodus 4:${i + 1}`,
      text: "Aaron",
    })),
  },
});

beforeEach(() => {
  search.mockReset();
  search.mockResolvedValue(verses(10, 35));
});

//The search page's URL always has the query it searches for
const render = (options: Record<string, string> = {}) => {
  const searchParams: Record<string, string> = { query: "Aaron", ...options };
  return SearchResultsPage({
    bibleId,
    searchValue: "Aaron",
    query: readQuery(searchParamSpec, searchParams),
    page: searchParams.page,
  });
};

/** The options the page passed to `client.search.search` */
const sentOptions = () => search.mock.calls[0][1];

describe("SearchResultsPage", () => {
  it("searches for the query with the demo's paging", async () => {
    await render();
    expect(search).toHaveBeenCalledWith(bibleId, {
      query: "Aaron",
      limit: 10,
      offset: 0,
    });
  });

  it("lets its URL set the other options", async () => {
    await render({
      limit: "25",
      offset: "50",
      sort: "canonical",
      range: "GEN.1.1-EXO.1.1",
      fuzziness: "0",
    });
    expect(sentOptions()).toEqual({
      query: "Aaron",
      limit: 25,
      offset: 50,
      sort: "canonical",
      range: "GEN.1.1-EXO.1.1",
      fuzziness: "0",
    });
  });

  it("reads the page number of older links", async () => {
    await render({ page: "2" });
    expect(sentOptions().offset).toBe(20);
  });

  it("prefers offset to an older page number", async () => {
    await render({ page: "2", offset: "5" });
    expect(sentOptions().offset).toBe(5);
  });

  it("keeps the demo's value in place of a rejected one", async () => {
    const page = await render({ limit: "1000" });
    expect(sentOptions().limit).toBe(10);
    expect(panelProps(page)?.query?.errors.map(({ name }) => name)).toEqual([
      "limit",
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const page = await render({ sort: "canonical" });
    expect(panelProps(page)?.request?.options).toBe(sentOptions());
  });

  it("pages by limit, keeping the reader's options", async () => {
    search.mockResolvedValue(verses(5, 35));
    const page = await render({ limit: "5", offset: "10", sort: "canonical" });
    const pager = propsOf(page, Pager);
    const link = (offset: number) =>
      `/bibles/${bibleId}/search?query=Aaron&limit=5&offset=${offset}&sort=canonical`;
    expect(pager?.previous).toEqual({ href: link(5), label: "Results 6–10" });
    expect(pager?.next).toEqual({ href: link(15), label: "Results 16–20" });
    expect(propsOf(page, PageHeader)?.details).toEqual(["Results 11–15 of 35"]);
  });

  it("says when the offset is past the last result", async () => {
    search.mockResolvedValue(verses(0, 35));
    const page = await render({ offset: "40" });
    expect(propsOf(page, Pager)).toBeUndefined();
    expect(JSON.stringify(propsOf(page, ExplorerLayout)?.result)).toContain(
      "No results from result 41. This search has 35.",
    );
  });

  it("shows the request and the API's reason when the API rejects it", async () => {
    search.mockRejectedValue(
      new BadRequestError("Invalid range", 400, '{"message":"Invalid range"}'),
    );
    const page = await render({ range: "XYZ.1" });
    const panel = panelProps(page);
    expect(panel?.request?.options).toMatchObject({ range: "XYZ.1" });
    expect(panel?.response).toBeUndefined();
    expect(propsOf(page, PageHeader)?.details).toEqual(["Not run"]);
    expect(JSON.stringify(propsOf(page, ExplorerLayout)?.result)).toContain(
      "The API didn’t run this search: Invalid range",
    );
  });

  it("keeps the query when the panel is reset", async () => {
    const page = await render({ sort: "canonical" });
    expect(panelProps(page)?.resetSearch).toBe("?query=Aaron");
  });

  it("passes on other errors", async () => {
    const error = new Error("boom");
    search.mockRejectedValue(error);
    await expect(render()).rejects.toBe(error);
  });
});
