import {
  BadRequestError,
  isKeywordSearchResult,
  isReferenceSearchResult,
  SearchParams,
} from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { searchParamSpec } from "@/utils/apiParams";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, queryString, readQuery } from "@/utils/readQuery";

type SearchResultsPageProps = {
  bibleId: string;
  /** The words to search for */
  searchValue: string;
  /** The page's path under `search/` */
  searchLink: string;
  /** The page's query parameters, such as `?sort=canonical` */
  searchParams: PageSearchParams;
};

const PAGE_SIZE = 10;

/**
 * The zero-based page number from a search page's `?page=` parameter. A missing or
 * malformed value, such as `?page=abc` or `?page=-1`, means the first page.
 */
export function toPageNumber(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page >= 0 ? page : 0;
}

/**
 * Componentized search results page. Executes a search and lists all content returned.
 * If a passage is searched, it will display those results properly as well.
 *
 * See our [Search Guide](https://docs.api.bible/guides/search) for more.
 */
export async function SearchResultsPage({
  bibleId,
  searchValue,
  searchLink,
  searchParams,
}: SearchResultsPageProps) {
  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Read the search options a reader set in the page's URL, such as `?sort=canonical`
  const query = readQuery(searchParamSpec, searchParams);
  //Execute a search with the given query using the `/bibles/{bibleId}/search?query={query}`
  //endpoint. The URL's options replace the demo's own choices. Links from before
  //`offset` could be set page through with `?page=`, which still works.
  const options: SearchParams = {
    query: searchValue,
    limit: PAGE_SIZE,
    offset: toPageNumber(searchParams.page) * PAGE_SIZE,
    ...query.options,
  };
  //The API answers 400 for a search it rejects, such as an offset far past the last
  //result or an unknown book in `range`. Its reason is shown instead of results, with
  //the request, so the reader can change it.
  const { response, rejection } = await client.search
    .search(bibleId, options)
    .then((response) => ({ response, rejection: undefined }))
    .catch((error: unknown) => {
      if (error instanceof BadRequestError) {
        return { response: undefined, rejection: error.message };
      }
      throw error;
    });
  const result = response?.data;

  //A keyword search returns a page of verses and the total number of matches. A verse
  //range returns only the passage it names. The SDK's type guards tell the two apart.
  const { verses, total } =
    result && isKeywordSearchResult(result) ? result : { verses: [], total: 0 };
  const passages =
    result && isReferenceSearchResult(result) ? result.passages : [];
  const isVerseSearch = verses.length > 0;

  const { limit = PAGE_SIZE, offset = 0 } = options;
  //Keeps the reader's options and moves `offset`
  const resultsLink = (start: number) =>
    `/bibles/${bibleId}/search/${searchLink}${queryString(query, { offset: start })}`;
  const firstResult = offset + 1;
  const lastResult = offset + verses.length;

  let summary = "No results";
  if (rejection) {
    summary = "Not run";
  } else if (isVerseSearch) {
    summary = `Results ${firstResult}–${lastResult} of ${total}`;
  } else if (passages.length > 0) {
    summary = `${passages.length} ${passages.length === 1 ? "passage" : "passages"}`;
  }

  //An offset past the last result comes back empty, so say so rather than "No results"
  //for a search that has them
  let emptyMessage = "No results found.";
  if (rejection) {
    emptyMessage = `The API didn’t run this search: ${rejection}`;
  } else if (offset > 0 && total > 0) {
    emptyMessage = `No results from result ${firstResult}. This search has ${total}.`;
  }

  return (
    <>
      <PageHeader
        title={`“${searchValue}”`}
        bible={bible}
        details={[summary]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Search", href: `/bibles/${bibleId}/search` },
          { title: searchValue },
        ]}
        actions={
          <>
            <LinkButton
              title="Choose another search"
              href={`/bibles/${bibleId}/search`}
            />
            {/* Pages through the results by changing `offset` by `limit` */}
            {isVerseSearch && (
              <Pager
                previous={
                  offset > 0
                    ? {
                        href: resultsLink(Math.max(offset - limit, 0)),
                        label: `Results ${Math.max(offset - limit, 0) + 1}–${Math.max(offset - limit, 0) + limit}`,
                      }
                    : undefined
                }
                next={
                  lastResult < total
                    ? {
                        href: resultsLink(lastResult),
                        label: `Results ${lastResult + 1}–${Math.min(lastResult + limit, total)}`,
                      }
                    : undefined
                }
              />
            )}
          </>
        }
      />

      <ExplorerLayout
        result={
          <ResultCard>
            {isVerseSearch ? (
              <ResultList
                items={verses.map((verse) => ({
                  title: (
                    <>
                      <span className="block text-sm font-semibold">
                        {verse.reference}
                      </span>
                      {verse.text}
                    </>
                  ),
                  href: `/bibles/${bibleId}/verses/${verse.id}`,
                  info: verse.id,
                }))}
                emptyMessage={emptyMessage}
              />
            ) : (
              <ResultList
                items={passages.map((passage) => ({
                  title: (
                    <>
                      <span className="block text-sm font-semibold">
                        {passage.reference}
                      </span>
                      <div
                        className="scripture-styles"
                        dangerouslySetInnerHTML={{
                          __html: passage.content ?? "",
                        }}
                      />
                    </>
                  ),
                  href: `/bibles/${bibleId}/passages/${passage.id}`,
                  info: passage.id,
                }))}
                emptyMessage={emptyMessage}
              />
            )}
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Search a Bible"
            request={{
              sdkMethod: "search.search",
              path: "/bibles/{bibleId}/search",
              pathParams: { bibleId },
              options,
            }}
            query={query}
            response={response}
          >
            <p>
              To search within a Bible, send a <code>GET</code> request to the
              endpoint above with the <b>Bible ID</b>, and the words you are
              looking for in the <code>query</code> parameter.{" "}
              <code>limit</code> and <code>offset</code> page through the
              results: the buttons at the top of the page move{" "}
              <code>offset</code> by <code>limit</code>. <code>sort</code>{" "}
              orders the results, <code>range</code> limits the search to some
              passages and <code>fuzziness</code> allows for misspellings.
              Change them above and send the request to try them. For more
              information, check out our{" "}
              <a href="https://docs.api.bible/guides/search">Search Guide</a>.
            </p>
            <p>
              Tip: The <code>text</code> property of each search result is the
              verse text alone, without footnotes or formatting. For more about
              a verse, try{" "}
              <a href="https://docs.api.bible/guides/verses#fetching-a-single-verse">
                fetching a single verse
              </a>
              .
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
