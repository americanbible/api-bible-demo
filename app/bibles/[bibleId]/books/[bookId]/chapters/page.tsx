import { BibleLanguage } from "@/components/BibleLanguage";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client, orNotFound } from "@/utils/api";
import { formatCount } from "@/utils/format";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type ChaptersListPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: ChaptersListPageProps) {
  const { bibleId, bookId } = await props.params;
  return bibleMetadata(bibleId, `${bookId} chapters`);
}

/**
 * Chapters list page. Renders the full list of chapters for the given book of the Bible.
 *
 * See our [Chapters Guide](https://docs.api.bible/guides/chapters) for more.
 */
export default async function ChaptersListPage(props: ChaptersListPageProps) {
  const { bibleId, bookId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint
  const { data: book } = await orNotFound(client.books.get(bibleId, bookId));
  //Fetch full list of chapters for the given book from the `/bibles/{bibleId}/books/{bookId}/chapters` endpoint
  const response = await orNotFound(client.chapters.list(bibleId, bookId));
  const chapters = response.data;

  return (
    <>
      <PageHeader
        title={
          <>
            <BibleLanguage bible={bible}>{book.name}</BibleLanguage> chapters
          </>
        }
        bible={bible}
        details={[formatCount(chapters.length, "chapter", "chapters")]}
        breadcrumbs={[
          { title: "Books", href: `/bibles/${bibleId}/books` },
          {
            title: <BibleLanguage bible={bible}>{book.name}</BibleLanguage>,
            href: `/bibles/${bibleId}/books/${bookId}`,
          },
          { title: "Chapters" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={chapters.map((chapter) => ({
                title: (
                  <BibleLanguage bible={bible} className="font-semibold">
                    {book.name} {chapter.number}
                  </BibleLanguage>
                ),
                href: `/bibles/${bibleId}/chapters/${chapter.id}`,
                info: chapter.id,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List chapters in a book"
            request={{
              sdkMethod: "chapters.list",
              path: "/bibles/{bibleId}/books/{bookId}/chapters",
              pathParams: { bibleId, bookId },
            }}
            response={response}
          >
            <p>
              To fetch a list of chapters for a book of the Bible, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Book ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/chapters">
                Chapters Guide
              </a>
              .
            </p>
            <p>
              Tip: The <code>/books</code> endpoint can also return chapters,
              with the <code>include-chapters</code> query parameter. For more,
              see our guide on{" "}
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
