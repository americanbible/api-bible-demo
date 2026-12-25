import { beforeEach, describe, expect, it, vi } from "vitest";
import BiblesPage from "@/app/bibles/page";
import { bibleListParamSpec } from "@/utils/apiParams";
import { demoBibles } from "@/utils/demoBibles";
import { panelProps } from "../panelProps";

const listBibles = vi.hoisted(() => vi.fn());

vi.mock("@/utils/api", () => ({
  client: { bibles: { list: listBibles } },
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const demoIds = demoBibles.map(({ id }) => id);

beforeEach(() => {
  listBibles.mockReset();
  listBibles.mockResolvedValue({ data: [] });
});

const render = (searchParams: Record<string, string>) =>
  BiblesPage({ searchParams: Promise.resolve(searchParams) });

describe("BiblesPage", () => {
  it("lists the demo's Bibles when its URL sets nothing", async () => {
    await render({});
    expect(listBibles).toHaveBeenCalledWith({ ids: demoIds });
  });

  it("sends the filters its URL sets, still limited to the demo's Bibles", async () => {
    await render({
      language: "eng",
      abbreviation: "KJV",
      name: "King James",
      "include-full-details": "true",
    });
    expect(listBibles).toHaveBeenCalledWith({
      language: "eng",
      abbreviation: "KJV",
      name: "King James",
      includeFullDetails: true,
      ids: demoIds,
    });
  });

  it("doesn't let its URL replace the demo's Bibles", async () => {
    await render({ ids: "someone-elses-01" });
    expect(listBibles).toHaveBeenCalledWith({ ids: demoIds });
  });

  it("doesn't send a value the API wouldn't accept, and says why", async () => {
    const page = await render({ language: "english" });
    expect(listBibles).toHaveBeenCalledWith({ ids: demoIds });
    expect(panelProps(page)?.query?.errors).toEqual([
      {
        name: "language",
        value: "english",
        message: "must be at most 3 characters",
      },
    ]);
  });

  it("shows the panel the reader's filters, without the demo's ids", async () => {
    const panel = panelProps(await render({ language: "spa" }));
    expect(panel?.request?.options).toEqual({ language: "spa" });
    expect(panel?.query?.spec).toBe(bibleListParamSpec);
  });
});
