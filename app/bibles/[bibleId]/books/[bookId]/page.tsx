import { BookGetParams } from "@americanbible/api-bible-sdk";
import { DetailsList } from "@/components/DetailsList";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { client, orNotFound } from "@/utils/api";
import { mayHaveSections } from "@/utils/demoBibles";
import { getBible } from "@/utils/getBible";

export const dynamic = "force-static";

type BookPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
};

/**
 * Single book page. Renders the book's details and links to its chapters and sections.
 *
 * See our [Books Guide](https://docs.api.bible/guides/books) for more.
 */
export default async function BookPage(props: BookPageProps) {
  const { bibleId, bookId } = await props.params;

  //Get this bible's details, fetched once per server from the `/bibles` endpoint
  const bible = await getBible(bibleId);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint
  const options: BookGetParams = { includeChapters: true };
  const response = await orNotFound(client.books.get(bibleId, bookId, options));
  const book = response.data;
  const chapterCount = book.chapters?.length ?? 0;

  return (
    <>
      <PageHeader
        title={book.name}
        bible={bible}
        details={[`${chapterCount} chapters`, book.id]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Books", href: `/bibles/${bibleId}/books` },
          { title: book.name },
        ]}
        actions={
          <>
            <LinkButton
              title="Chapters"
              href={`/bibles/${bibleId}/books/${bookId}/chapters`}
            />
            {/* Not every Bible has sections. The sections page says so for one that isn't a demo Bible. */}
            {mayHaveSections(bibleId) && (
              <LinkButton
                title="Sections"
                href={`/bibles/${bibleId}/books/${bookId}/sections`}
              />
            )}
          </>
        }
      />

      <ExplorerLayout
        result={
          <ResultCard caption="Selected fields from data">
            <DetailsList
              details={[
                { term: "Name", description: book.name },
                { term: "Long name", description: book.nameLong },
                { term: "Abbreviation", description: book.abbreviation },
                { term: "Book ID", description: book.id },
                { term: "Chapters", description: chapterCount },
              ]}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Get a book"
            request={{
              sdkMethod: "books.get",
              path: "/bibles/{bibleId}/books/{bookId}",
              pathParams: { bibleId, bookId },
              options,
            }}
            response={response}
          >
            <p>
              To fetch a single book for a Bible, send a <code>GET</code>{" "}
              request to the endpoint above with the <b>Bible ID</b> and{" "}
              <b>Book ID</b> you would like to fetch. For more information,
              check out our{" "}
              <a href="https://docs.api.bible/guides/books">Books Guide</a>.
            </p>
            <p>
              Tip: If you are having trouble finding the correct <b>Book ID</b>,
              try{" "}
              <a href="https://docs.api.bible/guides/books#fetching-a-list-of-books-for-a-bible">
                fetching the books in this Bible
              </a>{" "}
              first.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
