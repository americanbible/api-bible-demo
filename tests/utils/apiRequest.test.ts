import { describe, expect, it } from "vitest";
import {
  curlCommand,
  queryParams,
  requestUrl,
  sdkSnippet,
  type ApiRequest,
} from "@/utils/apiRequest";

const chapter: ApiRequest = {
  sdkMethod: "chapters.get",
  path: "/bibles/{bibleId}/chapters/{chapterId}",
  pathParams: { bibleId: "de4e12af7f28f599-02", chapterId: "GEN.1" },
  options: { contentType: "html", includeTitles: true },
};

describe("queryParams", () => {
  it("names options in kebab-case and sends their values as text", () => {
    expect(
      queryParams({
        sdkMethod: "bibles.list",
        path: "/bibles",
        options: { includeFullDetails: true, limit: 10, language: "eng" },
      }),
    ).toEqual([
      ["include-full-details", "true"],
      ["limit", "10"],
      ["language", "eng"],
    ]);
  });

  it("joins lists with commas", () => {
    expect(
      queryParams({
        sdkMethod: "bibles.list",
        path: "/bibles",
        options: { ids: ["a", "b", "c"] },
      }),
    ).toEqual([["ids", "a,b,c"]]);
  });

  it("leaves out unset options and empty lists, as the SDK does", () => {
    expect(
      queryParams({
        sdkMethod: "bibles.list",
        path: "/bibles",
        options: { language: undefined, ids: [], includeFullDetails: false },
      }),
    ).toEqual([["include-full-details", "false"]]);
  });

  it("is empty when the request has no options", () => {
    expect(queryParams({ sdkMethod: "bibles.list", path: "/bibles" })).toEqual(
      [],
    );
  });
});

describe("requestUrl", () => {
  it("fills in the path parameters and adds the query parameters", () => {
    expect(requestUrl(chapter)).toBe(
      "https://rest.api.bible/v1/bibles/de4e12af7f28f599-02/chapters/GEN.1?content-type=html&include-titles=true",
    );
  });

  it("encodes path and query values", () => {
    expect(
      requestUrl({
        sdkMethod: "search.search",
        path: "/bibles/{bibleId}/search",
        pathParams: { bibleId: "a/b c" },
        options: { query: "love & mercy" },
      }),
    ).toBe(
      "https://rest.api.bible/v1/bibles/a%2Fb%20c/search?query=love+%26+mercy",
    );
  });

  it("keeps a placeholder that has no value", () => {
    expect(
      requestUrl({ sdkMethod: "bibles.get", path: "/bibles/{bibleId}" }),
    ).toBe("https://rest.api.bible/v1/bibles/%7BbibleId%7D");
  });
});

describe("curlCommand", () => {
  it("requests the URL with the API key from the environment", () => {
    expect(curlCommand(chapter)).toBe(
      [
        `curl "${requestUrl(chapter)}" \\`,
        `  -H "api-key: $API_BIBLE_API_KEY"`,
      ].join("\n"),
    );
  });
});

describe("sdkSnippet", () => {
  it("passes the path parameters in order, then the options", () => {
    expect(sdkSnippet(chapter)).toBe(
      [
        `import { createBibleClient } from "@americanbible/api-bible-sdk";`,
        ``,
        `const client = createBibleClient({ apiKey: process.env.API_BIBLE_API_KEY });`,
        ``,
        `const response = await client.chapters.get("de4e12af7f28f599-02", "GEN.1", {`,
        `  contentType: "html",`,
        `  includeTitles: true,`,
        `});`,
      ].join("\n"),
    );
  });

  it("writes lists as arrays and leaves out options the SDK doesn't send", () => {
    expect(
      sdkSnippet({
        sdkMethod: "bibles.list",
        path: "/bibles",
        options: { ids: ["a", "b"], language: undefined, abbreviation: [] },
      }),
    ).toContain(`client.bibles.list({\n  ids: ["a", "b"],\n})`);
  });

  it("calls the method with no arguments when there are none", () => {
    expect(sdkSnippet({ sdkMethod: "bibles.list", path: "/bibles" })).toContain(
      "const response = await client.bibles.list();",
    );
  });
});
