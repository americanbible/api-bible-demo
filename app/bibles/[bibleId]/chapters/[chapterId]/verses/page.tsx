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

type VersesListPageProps = {
  params: Promise<{ bibleId: string; chapterId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: VersesListPageProps) {
  const { bibleId, chapterId } = await props.params;
  return bibleMetadata(bibleId, `${chapterId} verses`);
}

/**
 * Verses list page. Renders the full list of verses for the given chapter of the Bible.
 *
 * See our [Verses Guide](https://docs.api.bible/guides/verses) for more.
 */
export default async function VersesListPage(props: VersesListPageProps) {
  const { bibleId, chapterId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single chapter from the `/bibles/{bibleId}/chapters/{chapterId}` endpoint
  const { data: chapter } = await orNotFound(
    client.chapters.get(bibleId, chapterId),
  );
  //Fetch full list of verses for the given chapter from the `/bibles/{bibleId}/chapters/{chapterId}/verses` endpoint
  const response = await orNotFound(client.verses.list(bibleId, chapterId));
  const verses = response.data;
  //The reference is in the Bible's language. The ID shown when there is none is not.
  const reference = chapter.reference ? (
    <BibleLanguage bible={bible}>{chapter.reference}</BibleLanguage>
  ) : (
    chapter.id
  );

  return (
    <>
      <PageHeader
        title={<>{reference} verses</>}
        bible={bible}
        details={[formatCount(verses.length, "verse", "verses")]}
        breadcrumbs={[
          {
            title: reference,
            href: `/bibles/${bibleId}/chapters/${chapterId}`,
          },
          { title: "Verses" },
        ]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={verses.map((verse) => ({
                title: (
                  <BibleLanguage bible={bible} className="font-semibold">
                    {verse.reference}
                  </BibleLanguage>
                ),
                href: `/bibles/${bibleId}/verses/${verse.id}`,
                info: verse.id,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List verses in a chapter"
            request={{
              sdkMethod: "verses.list",
              path: "/bibles/{bibleId}/chapters/{chapterId}/verses",
              pathParams: { bibleId, chapterId },
            }}
            response={response}
          >
            <p>
              To fetch a list of verses for a chapter of the Bible, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Chapter ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/verses">Verses Guide</a>.
            </p>
            <p>
              Tip: You may also use the <code>/chapters</code> endpoint to fetch
              verse data. For more, see our guide on{" "}
              <a href="https://docs.api.bible/guides/chapters#fetching-a-list-of-chapters-for-a-book">
                Fetching a List of Chapters for a Book
              </a>
              .
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
