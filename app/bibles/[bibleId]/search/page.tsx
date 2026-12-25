import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
};

/**
 * The example searches this demo can run, each with its own page under `search/`
 */
const exampleSearches = [
  { query: "Aaron", path: "name", kind: "A name" },
  { query: "l?ve", path: "single-wildcard", kind: "A one-character wildcard" },
  { query: "wo*d", path: "wildcard", kind: "A wildcard" },
  { query: "John 3:16-19", path: "verse-range", kind: "A verse range" },
];

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: SearchPageProps) {
  const { bibleId } = await props.params;
  return bibleMetadata(bibleId, "Search");
}

/**
 * Search selection page. Provides a list of preselected search options for the user to test out our search functionality.
 *
 * See our [Search Guide](https://docs.api.bible/guides/search) for more.
 *
 * *Note: You cannot call the  `/search` endpoint in the API without a `query` attached to it, this is simply a utility page to reduce API usage.*
 */
export default async function SearchPage(props: SearchPageProps) {
  const { bibleId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);

  return (
    <>
      <PageHeader
        title="Search"
        bible={bible}
        breadcrumbs={[{ title: "Search" }]}
      />

      <ExplorerLayout
        requestLabel="How it works"
        result={
          <ResultCard caption="Choose an example search">
            <ResultList
              items={exampleSearches.map(({ query, path, kind }) => ({
                title: (
                  <span className="font-semibold">&ldquo;{query}&rdquo;</span>
                ),
                href: `/bibles/${bibleId}/search/${path}`,
                info: kind,
              }))}
            />
          </ResultCard>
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
