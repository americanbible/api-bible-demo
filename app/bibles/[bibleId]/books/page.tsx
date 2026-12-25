import { BookListParams } from "@americanbible/api-bible-sdk";
import { BibleLanguage } from "@/components/BibleLanguage";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { formatCount } from "@/utils/format";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type BooksListPageProps = {
  params: Promise<{ bibleId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: BooksListPageProps) {
  const { bibleId } = await props.params;
  return bibleMetadata(bibleId, "Books");
}

/**
 * Books list page. Renders the full list of books for a given Bible.
 *
 * See our [Books Guide](https://docs.api.bible/guides/books) for more.
 */
export default async function BooksListPage(props: BooksListPageProps) {
  const { bibleId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch full list of books for the given Bible from the `/bibles/{bibleId}/books` endpoint
  const options: BookListParams = { includeChapters: true };
  const response = await client.books.list(bibleId, options);
  const books = response.data;

  return (
    <>
      <PageHeader
        title="Books"
        bible={bible}
        details={[formatCount(books.length, "book", "books")]}
        breadcrumbs={[{ title: "Books" }]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={books.map((book) => ({
                title: (
                  <>
                    <BibleLanguage bible={bible} className="font-semibold">
                      {book.name}
                    </BibleLanguage>{" "}
                    ({book.id})
                  </>
                ),
                href: `/bibles/${bibleId}/books/${book.id}`,
                info: formatCount(
                  book.chapters?.length ?? 0,
                  "chapter",
                  "chapters",
                ),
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
              every book and chapter for this Bible in a single request.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
