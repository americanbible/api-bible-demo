import {
  AuthError,
  BadRequestError,
  NetworkError,
  NotFoundError,
  ServerError,
} from "@americanbible/api-bible-sdk";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  API_CACHE_SECONDS,
  API_MAX_AGE_SECONDS,
  client,
  isOlderThan,
  orNotFound,
} from "@/utils/api";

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
    (body: unknown, status = 200, date = new Date()) =>
    () =>
      new Response(JSON.stringify(body), {
        status,
        headers: {
          "content-type": "application/json",
          date: date.toUTCString(),
        },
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

  //Next.js can serve a cached response of any age once more while it refreshes it
  it("fetches past the cache when the cached response is too old", async () => {
    const old = new Date(Date.now() - (API_MAX_AGE_SECONDS + 60) * 1000);
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockImplementationOnce(async () => json(chapter, 200, old)())
      .mockImplementationOnce(async () => json(chapter)());
    vi.stubGlobal("fetch", fetch);
    await client.chapters.get("de4e12af7f28f599-02", "GEN.1");

    expect(fetch).toHaveBeenCalledTimes(2);
    const [input, init] = fetch.mock.calls[1];
    expect(new URL(String(input)).pathname).toBe(
      "/v1/bibles/de4e12af7f28f599-02/chapters/GEN.1",
    );
    expect(init?.cache).toBe("no-store");
    expect(init?.next).toBeUndefined();
    expect(new Headers(init?.headers).get("api-key")).toBe("test-api-key");
  });

  it("still rejects with NotFoundError when the API answers 404", async () => {
    stubFetch(json({ statusCode: 404, error: "Not Found" }, 404));
    await expect(
      client.chapters.get("de4e12af7f28f599-02", "GEN.999"),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("isOlderThan", () => {
  const sentAt = (date?: string) =>
    new Response(null, { headers: date ? { date } : {} });
  const now = Date.parse("Sat, 26 Dec 2026 12:00:00 GMT");

  it("compares the Date header with now", () => {
    const response = sentAt("Sat, 26 Dec 2026 11:00:00 GMT");
    expect(isOlderThan(response, 60 * 60 - 1, now)).toBe(true);
    expect(isOlderThan(response, 60 * 60, now)).toBe(false);
  });

  it("counts a response without a Date header as new", () => {
    expect(isOlderThan(sentAt(), 0, now)).toBe(false);
  });
});
