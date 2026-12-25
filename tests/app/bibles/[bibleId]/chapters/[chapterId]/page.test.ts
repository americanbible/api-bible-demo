import { beforeEach, describe, expect, it, vi } from "vitest";
import ChapterPage from "@/app/bibles/[bibleId]/chapters/[chapterId]/page";
import { contentParamSpec } from "@/utils/apiParams";
import { panelProps } from "../../../../panelProps";

const getChapter = vi.hoisted(() => vi.fn());

//The real `withParallels`, around a stand-in client
vi.mock("@/utils/api", async (importActual) => ({
  ...(await importActual<typeof import("@/utils/api")>()),
  client: { chapters: { get: getChapter } },
}));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

beforeEach(() => {
  getChapter.mockReset();
  getChapter.mockResolvedValue({
    data: {
      id: "JHN.3",
      content: "<p>For God so loved the world</p>",
      next: { id: "JHN.4" },
    },
  });
});

const render = (searchParams: Record<string, string>) =>
  ChapterPage({
    params: Promise.resolve({ bibleId, chapterId: "JHN.3" }),
    searchParams: Promise.resolve(searchParams),
  });

/**
 * The options the page passed to `client.chapters.get`
 */
const sentOptions = () => getChapter.mock.calls[0][2];

describe("ChapterPage", () => {
  it("sends the demo's own options when its URL sets none", async () => {
    await render({});
    expect(getChapter).toHaveBeenCalledWith(bibleId, "JHN.3", {
      contentType: "html",
      includeVerseSpans: true,
      includeTitles: true,
      includeNotes: true,
    });
  });

  it("lets its URL replace and add options", async () => {
    await render({
      "content-type": "text",
      "include-notes": "false",
      "include-chapter-numbers": "true",
    });
    expect(sentOptions()).toEqual({
      contentType: "text",
      includeVerseSpans: true,
      includeTitles: true,
      includeNotes: false,
      includeChapterNumbers: true,
    });
  });

  it("sends the Bibles its URL names in parallels as a list", async () => {
    await render({ parallels: "b1-01,b2-01" });
    expect(sentOptions().parallels).toEqual(["b1-01", "b2-01"]);
  });

  it("doesn't send a value the API wouldn't accept, and says why", async () => {
    const page = await render({ "content-type": "htm" });
    expect(sentOptions().contentType).toBe("html");
    expect(panelProps(page)?.query?.errors).toEqual([
      {
        name: "content-type",
        value: "htm",
        message: "must be html, json or text",
      },
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const page = await render({ "include-titles": "false" });
    const panel = panelProps(page);
    expect(panel?.request?.options).toBe(sentOptions());
    expect(panel?.query?.spec).toBe(contentParamSpec);
  });
});
