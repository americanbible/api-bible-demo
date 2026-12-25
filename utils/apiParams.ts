import type {
  BibleListParams,
  BookGetParams,
  BookListParams,
  ContentRenderingParams,
  SearchParams,
} from "@americanbible/api-bible-sdk";
import type { QuerySpec } from "./readQuery";

//The query parameters readers can change, with the types, choices and defaults the API
//reference gives them (https://rest.api.bible/v1/swagger.json, version 1.6.3). Where the
//reference sets no limit, the demo sets one, noted below.

/**
 * The parameters that format verse content, shared by the chapter, verse, passage and
 * section endpoints. See the [Verse Content Guide](https://docs.api.bible/guides/verses#verse-content).
 */
export const contentParamSpec: QuerySpec<ContentRenderingParams> = {
  contentType: {
    type: "choice",
    choices: ["html", "json", "text"],
    apiDefault: "html",
  },
  includeNotes: { type: "boolean", apiDefault: false },
  includeTitles: { type: "boolean", apiDefault: true },
  includeChapterNumbers: { type: "boolean", apiDefault: false },
  includeVerseNumbers: { type: "boolean", apiDefault: true },
  includeVerseSpans: { type: "boolean", apiDefault: false },
  //Other Bibles to return the same verses from. The reference sets no maximum; 5 Bibles
  //is the demo's. It doesn't say what a Bible ID looks like beyond its examples
  //(`de4e12af7f28f599-01`), so any letters, digits and hyphens are let through.
  parallels: {
    type: "list",
    maxItems: 5,
    itemPattern: /^[A-Za-z0-9-]+$/,
    itemHint: "made of letters, digits and hyphens",
    example: "de4e12af7f28f599-01",
  },
};

/**
 * The parameters of the endpoint that lists Bibles. See the
 * [Bibles Guide](https://docs.api.bible/guides/bibles).
 *
 * `ids` isn't here: the demo sends its own list of Bibles. `features` isn't either: the
 * SDK 2.0.2 can't send it.
 */
export const bibleListParamSpec: QuerySpec<BibleListParams> = {
  language: {
    type: "text",
    maxLength: 3,
    pattern: /^[A-Za-z]{3}$/,
    patternHint: "a three-letter ISO 639-3 code, such as eng",
    example: "eng",
  },
  //The reference sets no maximum length; 100 characters is the demo's
  abbreviation: { type: "text", maxLength: 100, example: "KJV" },
  name: { type: "text", maxLength: 100, example: "King James" },
  includeFullDetails: { type: "boolean", apiDefault: false },
};

/**
 * The parameters of the endpoint that lists a Bible's books. See the
 * [Books Guide](https://docs.api.bible/guides/books).
 */
export const bookListParamSpec: QuerySpec<BookListParams> = {
  includeChapters: { type: "boolean", apiDefault: false },
  includeChaptersAndSections: { type: "boolean", apiDefault: false },
};

/**
 * The parameters of the endpoint that gets one book. See the
 * [Books Guide](https://docs.api.bible/guides/books).
 */
export const bookParamSpec: QuerySpec<BookGetParams> = {
  includeChapters: { type: "boolean", apiDefault: false },
};

/**
 * The parameters of the search endpoint. See the [Search Guide](https://docs.api.bible/guides/search).
 */
export const searchParamSpec: QuerySpec<SearchParams> = {
  //The reference sets no maximum length; 200 characters is the demo's
  query: {
    type: "text",
    maxLength: 200,
    example: "love,world",
    isRequired: true,
  },
  //The reference sets no maximum; 100 results is the demo's
  limit: { type: "integer", min: 1, max: 100, apiDefault: 10 },
  offset: { type: "integer", min: 0, apiDefault: 0, isPosition: true },
  sort: {
    type: "choice",
    choices: ["relevance", "canonical", "reverse-canonical"],
    apiDefault: "relevance",
  },
  range: {
    type: "text",
    maxLength: 200,
    pattern: /^[A-Za-z0-9.-]+(,[A-Za-z0-9.-]+)*$/,
    patternHint: "passage IDs separated by commas, such as GEN.1.1-EXO.1.1",
    example: "GEN.1.1-EXO.1.1",
  },
  fuzziness: {
    type: "choice",
    choices: ["AUTO", "0", "1", "2"],
    apiDefault: "AUTO",
  },
};
