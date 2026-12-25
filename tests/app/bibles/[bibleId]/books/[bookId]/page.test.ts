import { beforeEach, describe, expect, it, vi } from "vitest";
import BookPage from "@/app/bibles/[bibleId]/books/[bookId]/page";
import { bookParamSpec } from "@/utils/apiParams";
import { panelProps } from "../../../../panelProps";

const getBook = vi.hoisted(() => vi.fn());

vi.mock("@/utils/api", () => ({
  client: { books: { get: getBook } },
  orNotFound: <T>(request: Promise<T>) => request,
}));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

beforeEach(() => {
  getBook.mockReset();
  getBook.mockResolvedValue({ data: { id: "GEN", name: "Genesis" } });
});

const render = (searchParams: Record<string, string>) =>
  BookPage({
    params: Promise.resolve({ bibleId, bookId: "GEN" }),
    searchParams: Promise.resolve(searchParams),
  });

describe("BookPage", () => {
  it("asks for chapters when its URL sets nothing", async () => {
    await render({});
    expect(getBook).toHaveBeenCalledWith(bibleId, "GEN", {
      includeChapters: true,
    });
  });

  it("lets its URL replace the demo's choice", async () => {
    await render({ "include-chapters": "false" });
    expect(getBook).toHaveBeenCalledWith(bibleId, "GEN", {
      includeChapters: false,
    });
  });

  it("doesn't send a value the API wouldn't accept, and says why", async () => {
    const page = await render({ "include-chapters": "no" });
    expect(getBook).toHaveBeenCalledWith(bibleId, "GEN", {
      includeChapters: true,
    });
    expect(panelProps(page)?.query?.errors).toEqual([
      {
        name: "include-chapters",
        value: "no",
        message: "must be true or false",
      },
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const panel = panelProps(await render({}));
    expect(panel?.request?.options).toBe(getBook.mock.calls[0][2]);
    expect(panel?.query?.spec).toBe(bookParamSpec);
  });
});
