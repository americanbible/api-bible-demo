import { isValidElement, ReactNode } from "react";
import { NotFoundError } from "@americanbible/api-bible-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PassagePage from "@/app/bibles/[bibleId]/passages/[passageId]/page";
import SectionPage from "@/app/bibles/[bibleId]/sections/[sectionId]/page";
import VersePage from "@/app/bibles/[bibleId]/verses/[verseId]/page";
import { Pager } from "@/components/Pager";
import { contentParamSpec } from "@/utils/apiParams";
import { panelProps } from "../../panelProps";

const getVerse = vi.hoisted(() => vi.fn());
const getPassage = vi.hoisted(() => vi.fn());
const getSection = vi.hoisted(() => vi.fn());

//The real `withParallels`, around a stand-in client
vi.mock("@/utils/api", async (importActual) => ({
  ...(await importActual<typeof import("@/utils/api")>()),
  client: {
    verses: { get: getVerse },
    passages: { get: getPassage },
    sections: { get: getSection },
  },
}));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

/**
 * The verse, passage and section pages send the same content options. Each renders with
 * its own ID in `params`, and calls its own SDK method.
 */
const pages = [
  {
    name: "VersePage",
    render: VersePage,
    params: { bibleId, verseId: "JHN.3.16" },
    id: "JHN.3.16",
    sdkCall: getVerse,
    hasPager: true,
  },
  {
    name: "PassagePage",
    render: PassagePage,
    params: { bibleId, passageId: "JHN.3.16-JHN.3.17" },
    id: "JHN.3.16-JHN.3.17",
    sdkCall: getPassage,
    hasPager: false,
  },
  {
    name: "SectionPage",
    render: SectionPage,
    params: { bibleId, sectionId: "JHN.S7" },
    id: "JHN.S7",
    sdkCall: getSection,
    hasPager: true,
  },
] as const;

/**
 * The props of the Pager in a page's output
 */
function pagerProps(node: ReactNode): Record<string, unknown> | undefined {
  if (Array.isArray(node)) {
    return node.map(pagerProps).find(Boolean);
  }
  if (!isValidElement<Record<string, unknown>>(node)) {
    return undefined;
  }
  if (node.type === Pager) {
    return node.props;
  }
  return Object.values(node.props)
    .map((prop) => pagerProps(prop as ReactNode))
    .find(Boolean);
}

describe.each(pages)("$name", (page) => {
  beforeEach(() => {
    page.sdkCall.mockReset();
    page.sdkCall.mockResolvedValue({
      data: {
        id: page.id,
        content: "<p>For God so loved the world</p>",
        previous: { id: "JHN.3.15" },
        next: { id: "JHN.3.17" },
      },
    });
  });

  const render = (searchParams: Record<string, string>) =>
    //Each page takes its own `params` type; the test gives each the right one
    (page.render as (props: object) => Promise<ReactNode>)({
      params: Promise.resolve(page.params),
      searchParams: Promise.resolve(searchParams),
    });

  /**
   * The options the page passed to its SDK method
   */
  const sentOptions = () => page.sdkCall.mock.calls[0][2];

  it("sends the demo's own options when its URL sets none", async () => {
    await render({});
    expect(page.sdkCall).toHaveBeenCalledWith(bibleId, page.id, {
      contentType: "html",
      includeVerseSpans: true,
    });
  });

  it("lets its URL replace and add options", async () => {
    await render({
      "content-type": "text",
      "include-verse-spans": "false",
      "include-notes": "true",
    });
    expect(sentOptions()).toEqual({
      contentType: "text",
      includeVerseSpans: false,
      includeNotes: true,
    });
  });

  it("sends the Bibles its URL names in parallels as a list", async () => {
    await render({ parallels: "b1-01,b2-01" });
    expect(sentOptions().parallels).toEqual(["b1-01", "b2-01"]);
  });

  it("shows the page without parallels the API refused, and says why", async () => {
    page.sdkCall.mockRejectedValueOnce(
      new NotFoundError("Bible not found", 404, ""),
    );
    const output = await render({
      "content-type": "text",
      parallels: "nope-01",
    });
    const panel = panelProps(output);
    expect(page.sdkCall.mock.calls[1][2]).toEqual({
      contentType: "text",
      includeVerseSpans: true,
    });
    expect(panel?.request?.options).toBe(page.sdkCall.mock.calls[1][2]);
    expect(panel?.query?.errors).toMatchObject([
      { name: "parallels", value: "nope-01" },
    ]);
  });

  it("doesn't send a value the API wouldn't accept, and says why", async () => {
    const output = await render({ "include-titles": "yes" });
    expect(sentOptions()).toEqual({
      contentType: "html",
      includeVerseSpans: true,
    });
    expect(panelProps(output)?.query?.errors).toEqual([
      {
        name: "include-titles",
        value: "yes",
        message: "must be true or false",
      },
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const output = await render({ "include-titles": "false" });
    const panel = panelProps(output);
    expect(panel?.request?.options).toBe(sentOptions());
    expect(panel?.query?.spec).toBe(contentParamSpec);
  });

  it.runIf(page.hasPager)(
    "keeps the reader's options on the previous and next links",
    async () => {
      const output = await render({ "content-type": "text" });
      const pager = pagerProps(output) as {
        previous: { href: string };
        next: { href: string };
      };
      expect(pager.previous.href).toMatch(/\/JHN\.3\.15\?content-type=text$/);
      expect(pager.next.href).toMatch(/\/JHN\.3\.17\?content-type=text$/);
    },
  );
});
