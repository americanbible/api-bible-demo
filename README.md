## API.Bible NextJS Demo Application

Welcome to the API.Bible NextJS demo application! This application was built to give you examples of how our API can be used to display Bible content. The URL structure of this application is intended to match that of our API to help you get familiar with how Bible data is queried. Along with the accompanying API results, each page will include a quick guide to querying the data that is being shown. If you want more details about our platform, be sure to check out our [documentation](https://docs.api.bible).

You can view the live demo app [here](https://demo.api.bible).

### Project Overview

#### Tech Stack

This app was built using the following technologies:

- [Next.js (App Router)](https://nextjs.org)
- [Typescript](https://www.typescriptlang.org)
- [React](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)

#### Making Calls to API.Bible

This app uses the [API.Bible JavaScript SDK](https://www.npmjs.com/package/@americanbible/api-bible-sdk) (`@americanbible/api-bible-sdk`) to make calls to API.Bible. The client is created once in [api.ts](./utils/api.ts), and each page calls it directly, so you can open any page file to see how its data is fetched. Detailed guides about each API endpoint can be found in our [documentation](https://docs.api.bible/guides/bibles) or our [API reference](https://api.bible/api-reference).

Since this app is using NextJS, all API calls are made on the server-side. This protects its API key and allows the opportunity to cache those requests. For your own application, it is recommended to use a similar pattern, as using your API key in a client-side application (html/javascript, basic React, etc.) will expose your API key.

Caching requests also allows this app to throttle the number of API calls it makes in a given month. A full standard Bible has over 31,000 verses, so minimizing duplicate API calls is extremely important (especially during active development).

#### Caching

Pages render on every request, but the API isn't called on every request. The client in [api.ts](./utils/api.ts) asks Next.js to keep each successful response in its [data cache](https://nextjs.org/docs/app/guides/caching) for a day (`API_CACHE_SECONDS`), so repeat views of a page are served from the cache.

- **What is cached:** successful (200) responses, keyed by URL and request headers. The headers include the API key, so each key has its own entries.
- **What isn't:** errors such as 404, 401, 429 and 5xx. A page for an unknown ID calls the API each time it is viewed.
- **Where:** in memory and in `.next/cache/fetch-cache`. On serverless hosting each instance has its own, short-lived copy. On a long-running `next start` the folder grows until the next deploy.
- **Size:** Next.js doesn't cache a response over 2 MB. It is still shown; it is just fetched again on each view.
- **Clearing it:** delete `.next/cache` or redeploy.

The [Bibles page](./app/bibles/page.tsx) is the one exception: it is prerendered at build time and rebuilt at most once a day.

#### How Each Page Shows Its Request

Every page shows its result next to a panel describing the API request behind it: the URL it called, its parameters, a short guide, and the same request as a curl command, as SDK code and as the response it returned.

Each page passes one `options` object both to its SDK call and to that panel, so the parameters shown are the ones sent:

```tsx
const options: ChapterGetParams = { contentType: "html", includeTitles: true };
const response = await client.chapters.get(bibleId, chapterId, options);

<RequestPanel
  title="Get a chapter"
  request={{
    sdkMethod: "chapters.get",
    path: "/bibles/{bibleId}/chapters/{chapterId}",
    pathParams: { bibleId, chapterId },
    options,
  }}
  response={response}
>
```

[apiRequest.ts](./utils/apiRequest.ts) turns that description into the URL, curl command and SDK code, naming query parameters the way the SDK does (`includeTitles` becomes `include-titles`). The panel and the layout around it are in [components/explorer](./components/explorer/).

The Response tab shows the response as the API sent it: its status, a few of its headers, and its body, shortened, with a button to show all of it. The client's `fetch` records each response in a store that lasts for one render ([recordedResponses.ts](./utils/recordedResponses.ts)), and the panel finds its request's response there by URL, so pages don't pass it along. It says when the API sent the response, from its `Date` header, which a response from the data cache keeps. It doesn't say how long the request took: Next.js serves a cached response the same way as a fresh one, so a time could be the cache's rather than the API's. If no response was recorded, the tab shows the `response` the page passed, as the SDK returned it. Only the headers listed in `SHOWN_HEADERS` and the rate-limit headers are shown, and the request's headers, which hold the API key, are never recorded.

#### Changing a Request's Parameters

On the chapter and search pages, readers can change the request's query parameters in the panel's parameter table and send it again. The values go in the page's URL under the API's names for them, so `/bibles/{bibleId}/chapters/JHN.3?content-type=text&include-notes=false` is a link to that request. The page reads them with `readQuery` and spreads them over its own choices:

```tsx
const query = readQuery(contentParamSpec, await props.searchParams);
const options: ChapterGetParams = {
  contentType: "html",
  includeTitles: true,
  ...query.options,
};
```

and passes `query={query}` to the `RequestPanel`, whose controls then show the options sent. [apiParams.ts](./utils/apiParams.ts) lists each endpoint's parameters with the types, choices and ranges the API reference gives them, and [readQuery.ts](./utils/readQuery.ts) checks each value against them: one the API wouldn't accept isn't sent, and the panel says why.

#### Structure

As mentioned earlier, the structure of this app is designed to mimic the API. Where an API endpoint exists, a page exists with details on the endpoint and the result of the API call. If you want more details on a specific page, you can search the [app](./app/) directory. We will also provide a quick guide below:

| API Endpoint                                      | Corresponding File                                                                                                                |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/bibles`                                         | [app/bibles/page.tsx](./app/bibles/page.tsx)                                                                                      |
| `/bibles/{bibleId}`                               | [app/bibles/[bibleId]/page.tsx](./app/bibles/[bibleId]/page.tsx)                                                                  |
| `/bibles/{bibleId}/books`                         | [app/bibles/[bibleId]/books/page.tsx](./app/bibles/[bibleId]/books/page.tsx)                                                      |
| `/bibles/{bibleId}/books/{bookId}`                | [app/bibles/[bibleId]/books/[bookId]/page.tsx](./app/bibles/[bibleId]/books/[bookId]/page.tsx)                                    |
| `/bibles/{bibleId}/books/{bookId}/chapters`       | [app/bibles/[bibleId]/books/[bookId]/chapters/page.tsx](./app/bibles/[bibleId]/books/[bookId]/chapters/page.tsx)                  |
| `/bibles/{bibleId}/books/{bookId}/sections`       | [app/bibles/[bibleId]/books/[bookId]/sections/page.tsx](./app/bibles/[bibleId]/books/[bookId]/sections/page.tsx)                  |
| `/bibles/{bibleId}/chapters/{chapterId}`          | [app/bibles/[bibleId]/chapters/[chapterId]/page.tsx](./app/bibles/[bibleId]/chapters/[chapterId]/page.tsx)                        |
| `/bibles/{bibleId}/chapters/{chapterId}/sections` | [app/bibles/[bibleId]/chapters/[chapterId]/sections/page.tsx](./app/bibles/[bibleId]/chapters/[chapterId]/sections/page.tsx)      |
| `/bibles/{bibleId}/chapters/{chapterId}/verses`   | [app/bibles/[bibleId]/chapters/[chapterId]/verses/page.tsx](./app/bibles/[bibleId]/chapters/[chapterId]/verses/page.tsx)          |
| `/bibles/{bibleId}/passages/{passageId}`          | [app/bibles/[bibleId]/passages/[passageId]/page.tsx](./app/bibles/[bibleId]/passages/[passageId]/page.tsx)                        |
| `/bibles/{bibleId}/search`                        | [app/bibles/[bibleId]/search/\_components/SearchResultsPage.tsx](./app/bibles/[bibleId]/search/_components/SearchResultsPage.tsx) |
| `/bibles/{bibleId}/sections/{sectionId}`          | [app/bibles/[bibleId]/sections/[sectionId]/page.tsx](./app/bibles/[bibleId]/sections/[sectionId]/page.tsx)                        |
| `/bibles/{bibleId}/verses/{verseId}`              | [app/bibles/[bibleId]/verses/[verseId]/page.tsx](./app/bibles/[bibleId]/verses/[verseId]/page.tsx)                                |

### Local Setup

This application has been configured to minimize local setup time. To get this application running locally, follow the steps below:

1. First, you will need to copy the [example .env](./.env.example) file into a new `.env` file.

2. Replace the `API_BIBLE_API_KEY` environment variable with your API.Bible API key. See the [authentication](https://docs.api.bible/quick-start/authentication) quick start guide for information on how to retrieve your API key.

3. Run the following:

```sh
npm install
npm run dev
```

4. Your application should now be running on `localhost:3000`

5. (optional) For demo purposes, the list of Bibles shown in the live demo app has been limited to the ones listed in [demoBibles.ts](./utils/demoBibles.ts). That list is used by the [Bibles page](./app/bibles/page.tsx) (as its `ids` option), by [getDemoBible.ts](./utils/getDemoBible.ts) and by the [BibleLayout](./app/bibles/[bibleId]/layout.tsx), which turns away any other Bible. To see every Bible you have access to, remove the `ids` option and the layout, and fetch each page's Bible with `client.bibles.get` instead of `getDemoBible`.

#### Checks

These need no API key and make no calls to the API. CI runs the first three on every pull request.

```sh
npm run lint
npm run typecheck   # tsc --noEmit
npm test            # Vitest, once
npm run test:watch  # Vitest, rerunning on each change
```

Unit tests live in [tests](./tests/), at the same path as the file they test: [utils/apiRequest.ts](./utils/apiRequest.ts) is tested by [tests/utils/apiRequest.test.ts](./tests/utils/apiRequest.test.ts). Add a test as `tests/<path>/<name>.test.ts`; the settings are in [vitest.config.mts](./vitest.config.mts).

### Future Updates

This application is still a work in progress. In the near future we hope to provide the following features:

1. [FUMS](https://docs.api.bible/resources/fair-use) integration
2. Audio Bible support
