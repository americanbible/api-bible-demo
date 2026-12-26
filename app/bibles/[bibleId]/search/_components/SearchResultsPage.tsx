import {
  BadRequestError,
  isKeywordSearchResult,
  isReferenceSearchResult,
  SearchParams,
} from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { FumsReport } from "@/components/FumsReport";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { getDemoBible } from "@/utils/getDemoBible";

type SearchResultsPageProps = {
  bibleId: string;
  page: number;
  searchValue: string;
  searchLink: string;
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
  page,
  searchValue,
  searchLink,
}: SearchResultsPageProps) {
  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Execute a search with the given query using the `/bibles/{bibleId}/search?query={query}` endpoint
  const options: SearchParams = {
    query: searchValue,
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  };
  const response = await client.search
    .search(bibleId, options)
    .catch((error: unknown) => {
      //The API answers 400 for an offset far past the last result
      if (page > 0 && error instanceof BadRequestError) notFound();
      throw error;
    });
  const result = response.data;

  //A keyword search returns a page of verses and the total number of matches. A verse
  //range returns only the passage it names. The SDK's type guards tell the two apart.
  const { verses, total } = isKeywordSearchResult(result)
    ? result
    : { verses: [], total: 0 };
  const passages = isReferenceSearchResult(result) ? result.passages : [];
  const isVerseSearch = verses.length > 0;

  //A page past the last result comes back empty, so show the 404 page rather
  //than "No results" for a search that has results on earlier pages
  if (page > 0 && isKeywordSearchResult(result) && verses.length === 0) {
    notFound();
  }

  const pageLink = (pageNumber: number) =>
    `/bibles/${bibleId}/search/${searchLink}?page=${pageNumber}`;
  const firstResult = page * PAGE_SIZE + 1;
  const lastResult = Math.min((page + 1) * PAGE_SIZE, total);

  let summary = "No results";
  if (isVerseSearch) {
    summary = `Results ${firstResult}–${lastResult} of ${total}`;
  } else if (passages.length > 0) {
    summary = `${passages.length} ${passages.length === 1 ? "passage" : "passages"}`;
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
            {/* The page number in the URL counts from zero, and the labels from one */}
            {isVerseSearch && (
              <Pager
                previous={
                  page > 0
                    ? { href: pageLink(page - 1), label: `Page ${page}` }
                    : undefined
                }
                next={
                  lastResult < total
                    ? { href: pageLink(page + 1), label: `Page ${page + 2}` }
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
                emptyMessage="No results found."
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
                emptyMessage="No results found."
              />
            )}
            {/* Report this view of the Scripture to FUMS, as API.Bible requires */}
            <FumsReport token={response.meta?.fumsToken} />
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
            response={response}
          >
            <p>
              To search within a Bible, send a <code>GET</code> request to the
              endpoint above with the <b>Bible ID</b>, and the words you are
              looking for in the <code>query</code> parameter.{" "}
              <code>limit</code> and <code>offset</code> page through the
              results. For more information, check out our{" "}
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
