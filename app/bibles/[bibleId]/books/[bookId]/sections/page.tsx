import { NotFoundError } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client, orNotFound } from "@/utils/api";
import { getBible } from "@/utils/getBible";

export const dynamic = "force-static";

type SectionsListPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
};

/**
 * Sections list page. Renders the full list of sections for the given book of the Bible.
 *
 * See our [Sections Guide](https://docs.api.bible/guides/sections) for more.
 */
export default async function BookSectionsListPage(
  props: SectionsListPageProps,
) {
  const { bibleId, bookId } = await props.params;

  //Get this bible's details, fetched once per server from the `/bibles` endpoint
  const bible = await getBible(bibleId);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint
  const { data: book } = await orNotFound(client.books.get(bibleId, bookId));
  //Fetch full list of sections for the given book from the `/bibles/{bibleId}/books/{bookId}/sections` endpoint.
  //It answers 404 for a book without sections, which this page shows as an empty list.
  //The book request above has already failed if the book itself doesn't exist.
  const response = await client.sections
    .listForBook(bibleId, bookId)
    .catch((error) => {
      if (error instanceof NotFoundError) return undefined;
      throw error;
    });
  const sections = response?.data ?? [];

  return (
    <>
      <PageHeader
        title={`${book.name} sections`}
        bible={bible}
        details={[`${sections.length} sections`]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Books", href: `/bibles/${bibleId}/books` },
          { title: book.name, href: `/bibles/${bibleId}/books/${bookId}` },
          { title: "Sections" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              emptyMessage="This Bible has no sections for this book."
              items={sections.map((section) => ({
                title: <span className="font-semibold">{section.title}</span>,
                href: `/bibles/${bibleId}/sections/${section.id}`,
                info: `${section.id} · ${section.firstVerseId} – ${section.lastVerseId}`,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List sections in a book"
            request={{
              sdkMethod: "sections.listForBook",
              path: "/bibles/{bibleId}/books/{bookId}/sections",
              pathParams: { bibleId, bookId },
            }}
            //Left out when the book has no sections and the API answered 404
            response={response}
          >
            <p>
              To fetch a list of sections for a book of the Bible, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Book ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/sections">
                Sections Guide
              </a>
              .
            </p>
            <p>
              A book without sections answers with a <code>404</code> error, so
              this page shows an empty list when it gets one.
            </p>
            <p>
              Tip: Not every Bible has sections. The <code>/books</code>{" "}
              endpoint shows which do, with the{" "}
              <code>include-chapters-and-sections</code> query parameter. For
              more, see our guide on{" "}
              <a href="https://docs.api.bible/guides/books#fetching-a-list-of-books-for-a-bible">
                Fetching a List of Books for a Bible
              </a>
              .
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
