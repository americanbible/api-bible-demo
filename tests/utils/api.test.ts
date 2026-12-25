import {
  AuthError,
  BadRequestError,
  NetworkError,
  NotFoundError,
  ServerError,
} from "@americanbible/api-bible-sdk";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { API_CACHE_SECONDS, client, orNotFound } from "@/utils/api";

//`notFound()` from Next.js only works while a page renders, so it is replaced with
//one that throws an error the tests can recognize
const notFoundError = vi.hoisted(() => new Error("notFound() was called"));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw notFoundError;
  },
}));

describe("orNotFound", () => {
  it("returns the response when the request succeeds", async () => {
    await expect(orNotFound(Promise.resolve({ data: 1 }))).resolves.toEqual({
      data: 1,
    });
  });

  it("shows the 404 page when the API answers 404", async () => {
    const error = new NotFoundError("Not Found", 404, "");
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(notFoundError);
  });

  it("shows the 404 page when the API answers 400 for a malformed ID", async () => {
    const error = new BadRequestError("Bad Request", 400, "");
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(notFoundError);
  });

  it.each([
    ["an auth error", new AuthError("Unauthorized", 401, "")],
    ["a server error", new ServerError("Server Error", 500, "")],
    ["a network error", new NetworkError("fetch failed")],
    ["any other error", new Error("boom")],
  ])("rethrows %s", async (_, error) => {
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(error);
  });
});

describe("client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /** Replaces `fetch` with one that answers every request with `response` */
  const stubFetch = (response: () => Response) => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => response());
    vi.stubGlobal("fetch", fetch);
    return fetch;
  };

  const chapter = {
    data: {
      id: "GEN.1",
      bibleId: "de4e12af7f28f599-02",
      bookId: "GEN",
      number: "1",
    },
  };

  const json =
    (body: unknown, status = 200) =>
    () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json" },
      });

  it("asks Next.js to keep each response for API_CACHE_SECONDS", async () => {
    const fetch = stubFetch(json(chapter));
    await client.chapters.get("de4e12af7f28f599-02", "GEN.1");

    expect(fetch).toHaveBeenCalledTimes(1);
    const [, init] = fetch.mock.calls[0];
    expect(init?.next).toEqual({ revalidate: API_CACHE_SECONDS });
  });

  //Next.js keys its cache on the URL and headers, so the API key header is what
  //gives each key its own entries
  it("keeps the SDK's URL, API key, redirect and abort signal", async () => {
    const fetch = stubFetch(json(chapter));
    await client.chapters.get("de4e12af7f28f599-02", "GEN.1", {
      contentType: "html",
      includeTitles: true,
    });

    const [input, init] = fetch.mock.calls[0];
    const url = new URL(String(input));
    expect(url.pathname).toBe("/v1/bibles/de4e12af7f28f599-02/chapters/GEN.1");
    expect(url.searchParams.get("content-type")).toBe("html");
    expect(url.searchParams.get("include-titles")).toBe("true");
    expect(new Headers(init?.headers).get("api-key")).toBe("test-api-key");
    expect(init?.redirect).toBe("manual");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("still rejects with NotFoundError when the API answers 404", async () => {
    stubFetch(json({ statusCode: 404, error: "Not Found" }, 404));
    await expect(
      client.chapters.get("de4e12af7f28f599-02", "GEN.999"),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

//Pages render on every request and read the API through the data cache. A page
//with `dynamic = "force-static"` would instead keep its first render until the
//next deploy.
describe("pages", () => {
  const pageFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return pageFiles(path);
      return entry.name === "page.tsx" ? [path] : [];
    });

  it.each(pageFiles("app"))("%s isn't forced static", (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(/force-static/);
  });
});
