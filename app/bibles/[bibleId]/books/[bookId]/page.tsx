import { BookGetParams } from "@americanbible/api-bible-sdk";
import { BibleLanguage } from "@/components/BibleLanguage";
import { DetailsList } from "@/components/DetailsList";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { client, orNotFound } from "@/utils/api";
import { hasSections } from "@/utils/demoBibles";
import { formatCount } from "@/utils/format";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type BookPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: BookPageProps) {
  const { bibleId, bookId } = await props.params;
  return bibleMetadata(bibleId, bookId);
}

/**
 * Single book page. Renders the book's details and links to its chapters and sections.
 *
 * See our [Books Guide](https://docs.api.bible/guides/books) for more.
 */
export default async function BookPage(props: BookPageProps) {
  const { bibleId, bookId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint
  const options: BookGetParams = { includeChapters: true };
  const response = await orNotFound(client.books.get(bibleId, bookId, options));
  const book = response.data;
  const chapterCount = book.chapters?.length ?? 0;

  return (
    <>
      <PageHeader
        title={<BibleLanguage bible={bible}>{book.name}</BibleLanguage>}
        bible={bible}
        details={[formatCount(chapterCount, "chapter", "chapters"), book.id]}
        breadcrumbs={[
          { title: "Books", href: `/bibles/${bibleId}/books` },
          { title: <BibleLanguage bible={bible}>{book.name}</BibleLanguage> },
        ]}
        actions={
          <>
            <LinkButton
              title="Chapters"
              href={`/bibles/${bibleId}/books/${bookId}/chapters`}
            />
            {/* Only link to sections for Bibles that include them */}
            {hasSections(bibleId) && (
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
                {
                  term: "Name",
                  description: (
                    <BibleLanguage bible={bible}>{book.name}</BibleLanguage>
                  ),
                },
                {
                  term: "Long name",
                  description: book.nameLong && (
                    <BibleLanguage bible={bible}>{book.nameLong}</BibleLanguage>
                  ),
                },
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
