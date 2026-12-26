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
  params: Promise<{ bibleId: string; chapterId: string }>;
};

/**
 * Sections list page. Renders the full list of sections for the given chapter of the Bible.
 *
 * See our [Sections Guide](https://docs.api.bible/guides/sections) for more.
 */
export default async function SectionsListPage(props: SectionsListPageProps) {
  const { bibleId, chapterId } = await props.params;

  //Get this bible's details, fetched once per server from the `/bibles` endpoint
  const bible = await getBible(bibleId);
  //Fetch a single chapter from the `/bibles/{bibleId}/chapters/{chapterId}` endpoint
  const { data: chapter } = await orNotFound(
    client.chapters.get(bibleId, chapterId),
  );
  //Fetch full list of sections for the given chapter from the `/bibles/{bibleId}/chapters/{chapterId}/sections` endpoint.
  //It answers 404 for a chapter without sections, which this page shows as an empty list.
  //The chapter request above has already failed if the chapter itself doesn't exist.
  const response = await client.sections
    .listForChapter(bibleId, chapterId)
    .catch((error) => {
      if (error instanceof NotFoundError) return undefined;
      throw error;
    });
  const sections = response?.data ?? [];
  const reference = chapter.reference ?? chapter.id;

  return (
    <>
      <PageHeader
        title={`${reference} sections`}
        bible={bible}
        details={[`${sections.length} sections`]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          {
            title: reference,
            href: `/bibles/${bibleId}/chapters/${chapterId}`,
          },
          { title: "Sections" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              emptyMessage="This Bible has no sections for this chapter."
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
            title="List sections in a chapter"
            request={{
              sdkMethod: "sections.listForChapter",
              path: "/bibles/{bibleId}/chapters/{chapterId}/sections",
              pathParams: { bibleId, chapterId },
            }}
            //Left out when the chapter has no sections and the API answered 404
            response={response}
          >
            <p>
              To fetch a list of sections for a chapter of the Bible, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Chapter ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/sections">
                Sections Guide
              </a>
              .
            </p>
            <p>
              A chapter without sections answers with a <code>404</code> error,
              so this page shows an empty list when it gets one.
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
