import { BookListParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { bookListParamSpec } from "@/utils/apiParams";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, readQuery } from "@/utils/readQuery";

type BooksListPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Books list page. Renders the full list of books for a given Bible.
 *
 * See our [Books Guide](https://docs.api.bible/guides/books) for more.
 */
export default async function BooksListPage(props: BooksListPageProps) {
  const { bibleId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Read the options a reader set in the page's URL, such as `?include-chapters=false`
  const query = readQuery(bookListParamSpec, await props.searchParams);
  //Fetch full list of books for the given Bible from the `/bibles/{bibleId}/books` endpoint.
  //The URL's options replace the demo's own choices.
  const options: BookListParams = { includeChapters: true, ...query.options };
  const response = await client.books.list(bibleId, options);
  const books = response.data;

  return (
    <>
      <PageHeader
        title="Books"
        bible={bible}
        details={[`${books.length} books`]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Books" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={books.map((book) => ({
                title: (
                  <>
                    <span className="font-semibold">{book.name}</span> (
                    {book.id})
                  </>
                ),
                href: `/bibles/${bibleId}/books/${book.id}`,
                //Books have chapters only when the request asks for them
                info: book.chapters && `${book.chapters.length} chapters`,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List books"
            request={{
              sdkMethod: "books.list",
              path: "/bibles/{bibleId}/books",
              pathParams: { bibleId },
              options,
            }}
            query={query}
            response={response}
          >
            <p>
              To fetch a list of books for a Bible, send a <code>GET</code>{" "}
              request to the endpoint above with the <b>Bible ID</b> of the
              Bible you would like to fetch. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/books">Books Guide</a>.
            </p>
            <p>
              Tip: The <code>include-chapters</code> query parameter fetches
              every book and chapter for this Bible in a single request. Set it
              to <code>false</code> above and send the request to see the
              difference.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
