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

type SectionsListPageProps = {
  params: Promise<{ bibleId: string; bookId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: SectionsListPageProps) {
  const { bibleId, bookId } = await props.params;
  return bibleMetadata(bibleId, `${bookId} sections`);
}

/**
 * Sections list page. Renders the full list of sections for the given book of the Bible.
 *
 * See our [Sections Guide](https://docs.api.bible/guides/sections) for more.
 */
export default async function BookSectionsListPage(
  props: SectionsListPageProps,
) {
  const { bibleId, bookId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single book from the `/bibles/{bibleId}/books/{bookId}` endpoint
  const { data: book } = await orNotFound(client.books.get(bibleId, bookId));
  //Fetch full list of sections for the given book from the `/bibles/{bibleId}/books/{bookId}/sections` endpoint
  const response = await orNotFound(
    client.sections.listForBook(bibleId, bookId),
  );
  const sections = response.data;

  return (
    <>
      <PageHeader
        title={
          <>
            <BibleLanguage bible={bible}>{book.name}</BibleLanguage> sections
          </>
        }
        bible={bible}
        details={[formatCount(sections.length, "section", "sections")]}
        breadcrumbs={[
          { title: "Books", href: `/bibles/${bibleId}/books` },
          {
            title: <BibleLanguage bible={bible}>{book.name}</BibleLanguage>,
            href: `/bibles/${bibleId}/books/${bookId}`,
          },
          { title: "Sections" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={sections.map((section) => ({
                title: (
                  <BibleLanguage bible={bible} className="font-semibold">
                    {section.title}
                  </BibleLanguage>
                ),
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
