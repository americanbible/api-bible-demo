import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { client } from "@/utils/api";
import { ApiRequest, requestUrl } from "@/utils/apiRequest";
import {
  findResponse,
  parseBody,
  recordResponse,
  responseKey,
  sentAt,
  shownHeaders,
} from "@/utils/recordedResponses";

//Outside a render React's `cache` keeps nothing. Here it keeps one store per test,
//as it keeps one per request to the server while a page renders.
const resetStore = vi.hoisted(() => ({ current: () => {} }));
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(make: () => T) => {
    let store: T | undefined;
    resetStore.current = () => {
      store = undefined;
    };
    return () => (store ??= make());
  },
}));

beforeEach(() => resetStore.current());

const apiResponse = (
  body: string,
  status = 200,
  headers: Record<string, string> = {},
) =>
  new Response(body, {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

describe("shownHeaders", () => {
  it("keeps only the listed headers and the rate limit, in the order sent", () => {
    const headers = new Headers([
      ["date", "Fri, 25 Dec 2026 18:00:00 GMT"],
      ["set-cookie", "session=secret"],
      ["x-ratelimit-remaining", "4999"],
      ["content-type", "application/json"],
      ["x-amzn-trace-id", "Root=1-abc"],
      ["api-key", "a-key-echoed-back"],
      ["authorization", "Bearer secret"],
    ]);
    expect(shownHeaders(headers)).toEqual([
      ["content-type", "application/json"],
      ["date", "Fri, 25 Dec 2026 18:00:00 GMT"],
      ["x-ratelimit-remaining", "4999"],
    ]);
  });
});

describe("responseKey", () => {
  it("is the same whatever the order of the query parameters", () => {
    expect(responseKey("https://rest.api.bible/v1/x?b=2&a=1")).toBe(
      responseKey("https://rest.api.bible/v1/x?a=1&b=2"),
    );
  });

  it("differs when a value differs", () => {
    expect(responseKey("https://rest.api.bible/v1/x?a=1")).not.toBe(
      responseKey("https://rest.api.bible/v1/x?a=2"),
    );
  });
});

describe("recordResponse", () => {
  const url = "https://rest.api.bible/v1/bibles/b1/chapters/JHN.3?a=1";

  it("records the status, the shown headers and the body as sent", async () => {
    await recordResponse(
      url,
      apiResponse('{"data":{"id":"JHN.3"}}', 200, { "set-cookie": "x=1" }),
    );
    expect(findResponse(url)).toEqual({
      status: 200,
      statusText: "",
      headers: [["content-type", "application/json"]],
      body: '{"data":{"id":"JHN.3"}}',
    });
  });

  it("leaves the response's body to be read", async () => {
    const response = apiResponse('{"data":1}');
    await recordResponse(url, response);
    await expect(response.json()).resolves.toEqual({ data: 1 });
  });

  it("records nothing for a body over the limit, which can still be read", async () => {
    const response = apiResponse('{"data":"0123456789"}');
    await recordResponse(url, response, 10);
    expect(findResponse(url)).toBeUndefined();
    await expect(response.text()).resolves.toBe('{"data":"0123456789"}');
  });

  it("records a body as text, whatever its characters", async () => {
    await recordResponse(url, apiResponse('{"name":"Ἐν ἀρχῇ 起初"}'));
    expect(findResponse(url)?.body).toBe('{"name":"Ἐν ἀρχῇ 起初"}');
  });

  it("records an empty body", async () => {
    await recordResponse(url, new Response(null, { status: 204 }));
    expect(findResponse(url)).toMatchObject({ status: 204, body: "" });
  });

  it("finds nothing for a URL that wasn't requested", async () => {
    await recordResponse(url, apiResponse("{}"));
    expect(findResponse(url.replace("a=1", "a=2"))).toBeUndefined();
  });
});

describe("sentAt", () => {
  const recorded = (headers: [string, string][]) => ({
    status: 200,
    statusText: "",
    headers,
    body: "",
  });

  it("reads the Date header", () => {
    expect(
      sentAt(
        recorded([["date", "Fri, 25 Dec 2026 18:26:47 GMT"]]),
      )?.toISOString(),
    ).toBe("2026-12-25T18:26:47.000Z");
  });

  it("is undefined without a valid Date header", () => {
    expect(sentAt(recorded([]))).toBeUndefined();
    expect(sentAt(recorded([["date", "not a date"]]))).toBeUndefined();
  });
});

describe("parseBody", () => {
  const recorded = (body: string) => ({
    status: 200,
    statusText: "",
    headers: [],
    body,
  });

  it("parses JSON", () => {
    expect(parseBody(recorded('{"a":[1]}'))).toEqual({ a: [1] });
  });

  it("is undefined for a body that isn't JSON", () => {
    expect(parseBody(recorded("<html>Bad gateway</html>"))).toBeUndefined();
  });
});

//The request panel finds a page's response by the URL it shows, so that URL must be
//the one the SDK requested
describe("client", () => {
  let fetch: ReturnType<typeof vi.fn<typeof globalThis.fetch>>;

  const chapter = JSON.stringify({
    data: {
      id: "JHN.3",
      bibleId: "de4e12af7f28f599-02",
      bookId: "JHN",
      number: "3",
    },
  });

  beforeEach(() => {
    fetch = vi.fn<typeof globalThis.fetch>(async () =>
      apiResponse(chapter, 200, {
        date: "Fri, 25 Dec 2026 18:26:47 GMT",
      }),
    );
    vi.stubGlobal("fetch", fetch);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("records a chapter under the URL the panel shows", async () => {
    const options = {
      contentType: "text",
      includeVerseSpans: true,
      includeNotes: false,
    } as const;
    await client.chapters.get("de4e12af7f28f599-02", "JHN.3", options);

    const request: ApiRequest = {
      sdkMethod: "chapters.get",
      path: "/bibles/{bibleId}/chapters/{chapterId}",
      pathParams: { bibleId: "de4e12af7f28f599-02", chapterId: "JHN.3" },
      options,
    };
    expect(findResponse(requestUrl(request))?.body).toBe(chapter);
  });

  it("records a search under the URL the panel shows", async () => {
    const options = {
      query: "love one another",
      limit: 10,
      offset: 20,
      sort: "canonical",
      range: "JHN.1-JHN.3,ROM",
      fuzziness: "AUTO",
    } as const;
    fetch.mockResolvedValue(apiResponse('{"data":{"verses":[],"total":0}}'));
    await client.search.search("de4e12af7f28f599-02", options);

    const request: ApiRequest = {
      sdkMethod: "search.search",
      path: "/bibles/{bibleId}/search",
      pathParams: { bibleId: "de4e12af7f28f599-02" },
      options,
    };
    expect(findResponse(requestUrl(request))?.status).toBe(200);
  });

  it("records an error response, which the SDK still rejects", async () => {
    fetch.mockResolvedValue(
      apiResponse('{"statusCode":400,"message":"bad range"}', 400),
    );
    await expect(
      client.search.search("de4e12af7f28f599-02", { query: "x", range: "?" }),
    ).rejects.toThrow();

    const recorded = findResponse(
      requestUrl({
        sdkMethod: "search.search",
        path: "/bibles/{bibleId}/search",
        pathParams: { bibleId: "de4e12af7f28f599-02" },
        options: { query: "x", range: "?" },
      }),
    );
    expect(recorded?.status).toBe(400);
    expect(parseBody(recorded!)).toEqual({
      statusCode: 400,
      message: "bad range",
    });
  });
});
