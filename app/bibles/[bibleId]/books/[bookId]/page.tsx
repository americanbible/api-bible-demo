import { BookGetParams } from "@americanbible/api-bible-sdk";
import { DetailsList } from "@/components/DetailsList";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { client, orNotFound } from "@/utils/api";
import { bookParamSpec } from "@/utils/apiParams";
import { hasSections } from "@/utils/demoBibles";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, readQuery } from "@/utils/readQuery";

type BookPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Single book page. Renders the book's details and links to its chapters and sections.
 *
 * See our [Books Guide](https://docs.api.bible/guides/books) for more.
 */
export default async function BookPage(props: BookPageProps) {
  const { bibleId, bookId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Read the options a reader set in the page's URL, such as `?include-chapters=false`
  const query = readQuery(bookParamSpec, await props.searchParams);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint.
  //The URL's options replace the demo's own choices.
  const options: BookGetParams = { includeChapters: true, ...query.options };
  const response = await orNotFound(client.books.get(bibleId, bookId, options));
  const book = response.data;
  //A book has chapters only when the request asks for them
  const chapterCount = book.chapters?.length;

  return (
    <>
      <PageHeader
        title={book.name}
        bible={bible}
        details={[
          chapterCount !== undefined && `${chapterCount} chapters`,
          book.id,
        ]}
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
            query={query}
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
