import { ChapterGetParams } from "@americanbible/api-bible-sdk";
import { BibleLanguage } from "@/components/BibleLanguage";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, orNotFound } from "@/utils/api";
import { hasSections } from "@/utils/demoBibles";
import { formatCount } from "@/utils/format";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type ChapterPageProps = {
  params: Promise<{ bibleId: string; chapterId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: ChapterPageProps) {
  const { bibleId, chapterId } = await props.params;
  return bibleMetadata(bibleId, chapterId);
}

/**
 * Single chapter page. Renders resulting chapter verse content.
 *
 * See our [Chapters Guide](https://docs.api.bible/guides/chapters) for more.
 */
export default async function ChapterPage(props: ChapterPageProps) {
  const { bibleId, chapterId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single chapter from the `/bibles/{bibleId}/chapters/{chapterId}` endpoint
  const options: ChapterGetParams = {
    contentType: "html",
    includeVerseSpans: true,
    includeTitles: true,
    includeNotes: true,
  };
  const response = await orNotFound(
    client.chapters.get(bibleId, chapterId, options),
  );
  const chapter = response.data;
  //The reference is in the Bible's language. The ID shown when there is none is not.
  const reference = chapter.reference ? (
    <BibleLanguage bible={bible}>{chapter.reference}</BibleLanguage>
  ) : (
    chapter.id
  );

  return (
    <>
      <PageHeader
        title={reference}
        bible={bible}
        details={[
          chapter.verseCount !== undefined &&
            formatCount(chapter.verseCount, "verse", "verses"),
          chapter.id,
        ]}
        breadcrumbs={[
          { title: "Books", href: `/bibles/${bibleId}/books` },
          { title: reference },
        ]}
        actions={
          <>
            <LinkButton
              title="Verses"
              href={`/bibles/${bibleId}/chapters/${chapterId}/verses`}
            />
            {/* Only link to sections for Bibles that include them */}
            {hasSections(bibleId) && (
              <LinkButton
                title="Sections"
                href={`/bibles/${bibleId}/chapters/${chapterId}/sections`}
              />
            )}
            <Pager
              previous={
                chapter.previous && {
                  href: `/bibles/${bibleId}/chapters/${chapter.previous.id}`,
                  label: chapter.previous.id,
                }
              }
              next={
                chapter.next && {
                  href: `/bibles/${bibleId}/chapters/${chapter.next.id}`,
                  label: chapter.next.id,
                }
              }
            />
          </>
        }
      />

      <ExplorerLayout
        result={
          <ResultCard
            caption={
              <>
                Rendered from <code>data.content</code> with scripture-styles
              </>
            }
            footer={chapter.copyright}
          >
            <ScriptureContent bible={bible} content={chapter.content} />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Get a chapter"
            request={{
              sdkMethod: "chapters.get",
              path: "/bibles/{bibleId}/chapters/{chapterId}",
              pathParams: { bibleId, chapterId },
              options,
            }}
            response={response}
          >
            <p>
              To fetch a single chapter, send a <code>GET</code> request to the
              endpoint above with the <b>Bible ID</b> and <b>Chapter ID</b> you
              would like to fetch. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/chapters">
                Chapters Guide
              </a>
              .
            </p>
            <p>
              Tip: Along with information about the chapter, this endpoint
              returns all of its verse content in the <code>content</code>{" "}
              field. The query parameters set how that content is formatted; see
              our{" "}
              <a href="https://docs.api.bible/guides/verses#verse-content">
                Verse Content Guide
              </a>{" "}
              for more.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
