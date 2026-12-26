import { readdirSync } from "node:fs";
import { createBibleClient } from "@americanbible/api-bible-sdk";
import { isValidElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { ApiRequest, queryParams, requestUrl } from "@/utils/apiRequest";
import apiReference from "../apiReference.json";

//Checks that each page's request panel shows a request the page really makes, and that
//the request is one the API reference describes. `tests/apiReference.json` is a snapshot
//of the reference; `npm run update-api-reference` writes it again.

type SdkCall = { sdkMethod: string; args: unknown[] };

//Every call a page makes to the SDK, in order
const calls = vi.hoisted((): SdkCall[] => []);

//The pages call this client in place of the real one. It records each call and answers
//with just enough data for the page to render.
vi.mock("@/utils/api", () => ({
  client: new Proxy(
    {},
    {
      get: (_, resource: string) =>
        new Proxy(
          {},
          {
            get:
              (_, method: string) =>
              async (...args: unknown[]) => {
                const sdkMethod = `${resource}.${method}`;
                calls.push({ sdkMethod, args });
                return { data: sampleData(sdkMethod, args) };
              },
          },
        ),
    },
  ),
  orNotFound: <T>(request: Promise<T>) => request,
}));

//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

//The fields of a Bible that pages read
const bible = {
  id: "de4e12af7f28f599-01",
  name: "Demo Bible",
  abbreviation: "DEMO",
  language: { name: "English" },
  countries: [],
  type: "text",
};

function sampleData(sdkMethod: string, args: unknown[]) {
  switch (sdkMethod) {
    case "bibles.list":
      return [bible];
    case "bibles.get":
      return bible;
    case "search.search":
      return { verses: [], total: 0 };
    default:
      return sdkMethod.split(".")[1].startsWith("list") ? [] : { id: args[1] };
  }
}

/**
 * Each page file under `app`, with its route: `bibles/[bibleId]/page.tsx`
 */
const pages = readdirSync(new URL("../../app", import.meta.url), {
  recursive: true,
  encoding: "utf8",
})
  .filter((file) => file.endsWith("page.tsx"))
  .sort();

/**
 * A value for each of a route's dynamic segments: `[chapterId]` becomes `chapterId-value`
 */
const routeParams = (page: string) =>
  Object.fromEntries(
    [...page.matchAll(/\[(\w+)\]/g)].map(([, name]) => [
      name,
      name === "bibleId" ? bible.id : `${name}-value`,
    ]),
  );

type Page = (props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}) => Promise<ReactNode>;

/**
 * The `request` of each RequestPanel in a rendered page. Only the page's own function
 * runs: the components it returns are not rendered, but their props are already set.
 */
function panelRequests(node: unknown): (ApiRequest | undefined)[] {
  if (Array.isArray(node)) {
    return node.flatMap(panelRequests);
  }
  if (!isValidElement<Record<string, unknown>>(node)) {
    return [];
  }
  if (node.type === RequestPanel) {
    return [node.props.request as ApiRequest | undefined];
  }
  return Object.values(node.props).flatMap(panelRequests);
}

/**
 * The URL the real SDK requests for a call. Its `fetch` records the URL and answers 404,
 * so nothing reaches the API.
 */
async function sdkUrl({ sdkMethod, args }: SdkCall): Promise<string> {
  const urls: string[] = [];
  const sdk = createBibleClient({
    apiKey: "test-api-key",
    retry: { maxAttempts: 1 },
    fetch: async (input) => {
      urls.push(input instanceof Request ? input.url : String(input));
      return new Response("{}", { status: 404 });
    },
  });
  const [resource, method] = sdkMethod.split(".");
  const api = (
    sdk as unknown as Record<
      string,
      Record<string, (...args: unknown[]) => Promise<unknown>>
    >
  )[resource];
  await api[method](...args).catch(() => {});
  expect(urls, `${sdkMethod} should make one request`).toHaveLength(1);
  return urls[0];
}

/**
 * The pages that explain the API without making a request. Every other page shows
 * exactly one request, so a page whose panel the test can't find fails until it is
 * listed here.
 */
const pagesWithoutRequest = [
  "page.tsx",
  "bibles/[bibleId]/passages/page.tsx",
  "bibles/[bibleId]/search/page.tsx",
];

const operations: Record<
  string,
  { pathParameters: string[]; queryParameters: string[] }
> = apiReference.operations;

beforeEach(() => {
  calls.length = 0;
});

describe.each(pages)("app/%s", (page) => {
  it("shows a request that it makes, as the API reference describes it", async () => {
    const { default: Page } = (await import(
      /* @vite-ignore */ `@/app/${page}`
    )) as {
      default: Page;
    };
    const tree = await Page({
      params: Promise.resolve(routeParams(page)),
      searchParams: Promise.resolve({}),
    });

    const requests = panelRequests(tree).filter((request) => request);
    if (pagesWithoutRequest.includes(page)) {
      expect(requests, "a page listed as making no request").toEqual([]);
      return;
    }
    expect(
      requests.length,
      "request panels found (a panel inside a child component isn't found; list pages that make no request in pagesWithoutRequest)",
    ).toBe(1);
    const request = requests[0]!;
    const pathParams = Object.values(request.pathParams ?? {});

    //The page called the SDK method the panel names, with the path parameters it shows
    const call = calls.find(
      ({ sdkMethod, args }) =>
        sdkMethod === request.sdkMethod &&
        pathParams.every((value, index) => args[index] === value),
    );
    expect(
      call,
      `the page should call ${request.sdkMethod}(${pathParams.join(", ")}); it called ${calls.map(({ sdkMethod }) => sdkMethod).join(", ")}`,
    ).toBeDefined();

    //The SDK requests the panel's URL. The page may send options the panel leaves out,
    //as `/bibles` does with `ids`, but every option the panel shows is sent.
    const shown = new URL(requestUrl(request));
    const sent = new URL(await sdkUrl(call!));
    expect(sent.origin + sent.pathname, "the URL the SDK requests").toBe(
      shown.origin + shown.pathname,
    );
    for (const [name, value] of shown.searchParams) {
      expect(sent.searchParams.get(name), `query parameter ${name}`).toBe(
        value,
      );
    }

    //The API reference has this operation, with these path and query parameters
    const operation = operations[`GET ${request.path}`];
    expect(operation, `GET ${request.path} in the API reference`).toBeDefined();
    //The panel names the path parameters in the order of the path's placeholders, and
    //they are the reference's (whose list order means nothing)
    const pathParamNames = Object.keys(request.pathParams ?? {});
    expect(pathParamNames, "path parameters").toEqual(
      [...request.path.matchAll(/\{(\w+)\}/g)].map(([, name]) => name),
    );
    expect([...pathParamNames].sort(), "path parameters").toEqual(
      [...operation.pathParameters].sort(),
    );
    const names = new Set([
      ...queryParams(request).map(([name]) => name),
      ...sent.searchParams.keys(),
    ]);
    for (const name of names) {
      expect(operation.queryParameters, "query parameters").toContain(name);
    }
  });
});
