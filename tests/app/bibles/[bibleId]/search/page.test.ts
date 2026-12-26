import { beforeEach, describe, expect, it, vi } from "vitest";
import SearchPage from "@/app/bibles/[bibleId]/search/page";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { panelProps, propsOf } from "../../../panelProps";

const search = vi.hoisted(() => vi.fn());

vi.mock("@/utils/api", () => ({ client: { search: { search } } }));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

beforeEach(() => {
  search.mockReset();
  search.mockResolvedValue({
    data: { query: "love", limit: 10, offset: 0, total: 0, verses: [] },
  });
});

const render = (searchParams: Record<string, string>) =>
  SearchPage({
    params: Promise.resolve({ bibleId }),
    searchParams: Promise.resolve(searchParams),
  });

/** The search box and examples, or the results */
const resultText = async (searchParams: Record<string, string>) =>
  JSON.stringify(propsOf(await render(searchParams), ExplorerLayout)?.result);

describe("SearchPage", () => {
  it("shows a search box, and doesn't search, without a query", async () => {
    const page = await render({ sort: "canonical" });
    expect(search).not.toHaveBeenCalled();
    expect(panelProps(page)?.request).toBeUndefined();
    expect(await resultText({})).not.toContain("search-query-error");
  });

  it("says why it didn't search for a query the API wouldn't accept", async () => {
    const text = await resultText({ query: "a".repeat(201) });
    expect(search).not.toHaveBeenCalled();
    expect(text).toContain("The query must be at most 200 characters.");
  });

  it("asks for words when the query is only spaces", async () => {
    const text = await resultText({ query: "  " });
    expect(search).not.toHaveBeenCalled();
    expect(text).toContain("Enter the words to search for.");
  });

  it("searches for the query in its URL with the demo's paging", async () => {
    await render({ query: "love" });
    expect(search).toHaveBeenCalledWith(bibleId, {
      query: "love",
      limit: 10,
      offset: 0,
    });
  });

  it("reads the page number of links to the old example pages", async () => {
    //The redirects from those pages keep their `?page=`
    await render({ query: "Aaron", page: "2" });
    expect(search.mock.calls[0][1].offset).toBe(20);
  });
});
