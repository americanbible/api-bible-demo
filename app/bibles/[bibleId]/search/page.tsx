import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { searchParamSpec } from "@/utils/apiParams";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, readQuery } from "@/utils/readQuery";
import { SearchResultsPage } from "./_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Example searches, each a link to this page with its query
 */
const exampleSearches = [
  { query: "Aaron", kind: "A name" },
  { query: "l?ve", kind: "A one-character wildcard" },
  { query: "wo*d", kind: "A wildcard" },
  { query: "John 3:16-19", kind: "A verse range" },
];

/**
 * Search page. With a `?query=` in its URL, it searches the Bible and lists the results.
 * Without one, it shows a search box and some example searches to try.
 *
 * See our [Search Guide](https://docs.api.bible/guides/search) for more.
 *
 * *Note: You cannot call the `/search` endpoint in the API without a `query` attached to it.*
 */
export default async function SearchPage(props: SearchPageProps) {
  const { bibleId } = await props.params;
  const searchParams = await props.searchParams;
  //Read the search options from the page's URL, such as `?query=love&sort=canonical`
  const query = readQuery(searchParamSpec, searchParams);

  const searchValue = query.options.query;
  if (searchValue) {
    return SearchResultsPage({
      bibleId,
      searchValue,
      query,
      page: searchParams.page,
    });
  }

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Why a query in the URL wasn't searched for: the API wouldn't accept it, such as one
  //that is too long, or it is only spaces
  const queryError = query.errors.find(({ name }) => name === "query");
  let queryMessage: string | undefined;
  if (queryError) {
    queryMessage = `The query ${queryError.message}.`;
  } else if (searchParams.query !== undefined) {
    queryMessage = "Enter the words to search for.";
  }

  return (
    <>
      <PageHeader
        title="Search"
        bible={bible}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Search" },
        ]}
      />

      <ExplorerLayout
        requestLabel="How it works"
        result={
          <div className="flex flex-col gap-4">
            <ResultCard label="Search this Bible">
              <form method="get" className="flex flex-col gap-2 p-5">
                <label htmlFor="search-query" className="text-sm font-medium">
                  Search this Bible
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="search-query"
                    name="query"
                    type="search"
                    required
                    maxLength={searchParamSpec.query?.maxLength}
                    defaultValue={queryError?.value}
                    placeholder={searchParamSpec.query?.example}
                    aria-invalid={queryMessage ? true : undefined}
                    aria-describedby={
                      queryMessage ? "search-query-error" : undefined
                    }
                    className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-invalid:border-red-600"
                  />
                  <button
                    type="submit"
                    className="min-h-11 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    Search
                  </button>
                </div>
                {queryMessage && (
                  <p
                    id="search-query-error"
                    role="alert"
                    className="text-sm text-red-700"
                  >
                    {queryMessage}
                  </p>
                )}
              </form>
            </ResultCard>
            <ResultCard label="Example searches" caption="Or try an example">
              <ResultList
                items={exampleSearches.map(({ query, kind }) => ({
                  title: (
                    <span className="font-semibold">&ldquo;{query}&rdquo;</span>
                  ),
                  href: `/bibles/${bibleId}/search?query=${encodeURIComponent(query)}`,
                  info: kind,
                }))}
              />
            </ResultCard>
          </div>
        }
        request={
          <RequestPanel title="How to search">
            <p>
              A search matches every verse that contains all of the keywords in
              its query. A query can be a keyword (&ldquo;love&rdquo;), a
              comma-separated list of keywords (&ldquo;love,world&rdquo;) or a
              verse range (&ldquo;John 3:16-19&rdquo;). The order of keywords
              doesn&apos;t matter, but{" "}
              <i>every keyword must be in a verse for it to match</i>. A verse
              range returns that <b>passage</b> instead. For more information,
              check out our{" "}
              <a href="https://docs.api.bible/guides/search">Search Guide</a>.
            </p>
            <p>
              Tip: Wildcard searches are supported using <code>*</code> (match
              any number of characters) or <code>?</code> (match one character).
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
