import { BadRequestError } from "@americanbible/api-bible-sdk";
import { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SearchPage from "@/app/bibles/[bibleId]/search/page";
import { panelProps } from "../../../panelProps";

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

describe("SearchPage", () => {
  it("doesn't search without a query", async () => {
    const page = await render({ sort: "canonical" });
    expect(search).not.toHaveBeenCalled();
    expect(panelProps(page)?.request).toBeUndefined();
  });

  it("doesn't search with a query the API wouldn't accept", async () => {
    await render({ query: "a".repeat(201) });
    expect(search).not.toHaveBeenCalled();
  });

  it("searches for the query in its URL with the demo's paging", async () => {
    await render({ query: "love" });
    expect(search).toHaveBeenCalledWith(bibleId, {
      query: "love",
      limit: 10,
      offset: 0,
    });
  });

  it("lets its URL set the other options", async () => {
    await render({
      query: "l?ve",
      limit: "25",
      offset: "50",
      sort: "canonical",
      range: "GEN.1.1-EXO.1.1",
      fuzziness: "0",
    });
    expect(search).toHaveBeenCalledWith(bibleId, {
      query: "l?ve",
      limit: 25,
      offset: 50,
      sort: "canonical",
      range: "GEN.1.1-EXO.1.1",
      fuzziness: "0",
    });
  });

  it("keeps the demo's value in place of a rejected one", async () => {
    const page = await render({ query: "love", limit: "1000" });
    expect(search.mock.calls[0][1].limit).toBe(10);
    expect(panelProps(page)?.query?.errors.map(({ name }) => name)).toEqual([
      "limit",
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const page = await render({ query: "love", sort: "canonical" });
    expect(panelProps(page)?.request?.options).toBe(search.mock.calls[0][1]);
  });

  it("shows the request, without a response, when the API rejects it", async () => {
    search.mockRejectedValue(
      new BadRequestError("Invalid range", 400, '{"message":"Invalid range"}'),
    );
    const page = await render({ query: "love", range: "XYZ.1" });
    const panel = panelProps(page);
    expect(panel?.request?.options).toMatchObject({ range: "XYZ.1" });
    expect(panel?.response).toBeUndefined();
    expect(JSON.stringify(resultOf(page))).toContain("Invalid range");
  });

  it("passes on other errors", async () => {
    const error = new Error("boom");
    search.mockRejectedValue(error);
    await expect(render({ query: "love" })).rejects.toBe(error);
  });
});

/**
 * The `result` side of the page's ExplorerLayout
 */
function resultOf(page: unknown): unknown {
  const [, layout] = (page as ReactElement<{ children: ReactElement[] }>).props
    .children;
  return (layout.props as { result: unknown }).result;
}
