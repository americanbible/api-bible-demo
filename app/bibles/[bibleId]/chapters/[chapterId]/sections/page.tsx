import { NotFoundError } from "@americanbible/api-bible-sdk";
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
  params: Promise<{ bibleId: string; chapterId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: SectionsListPageProps) {
  const { bibleId, chapterId } = await props.params;
  return bibleMetadata(bibleId, `${chapterId} sections`);
}

/**
 * Sections list page. Renders the full list of sections for the given chapter of the Bible.
 *
 * See our [Sections Guide](https://docs.api.bible/guides/sections) for more.
 */
export default async function SectionsListPage(props: SectionsListPageProps) {
  const { bibleId, chapterId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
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
  //The reference is in the Bible's language. The ID shown when there is none is not.
  const reference = chapter.reference ? (
    <BibleLanguage bible={bible}>{chapter.reference}</BibleLanguage>
  ) : (
    chapter.id
  );

  return (
    <>
      <PageHeader
        title={<>{reference} sections</>}
        bible={bible}
        details={[formatCount(sections.length, "section", "sections")]}
        breadcrumbs={[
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
