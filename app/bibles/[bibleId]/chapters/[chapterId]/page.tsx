import { ChapterGetParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ParallelContent } from "@/components/ParallelContent";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, withParallels } from "@/utils/api";
import { contentParamSpec } from "@/utils/apiParams";
import { hasSections } from "@/utils/demoBibles";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, queryString, readQuery } from "@/utils/readQuery";

type ChapterPageProps = {
  params: Promise<{ bibleId: string; chapterId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Single chapter page. Renders resulting chapter verse content.
 *
 * See our [Chapters Guide](https://docs.api.bible/guides/chapters) for more.
 */
export default async function ChapterPage(props: ChapterPageProps) {
  const { bibleId, chapterId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Read the content options a reader set in the page's URL, such as `?content-type=text`
  const query = readQuery(contentParamSpec, await props.searchParams);
  //Fetch a single chapter from the `/bibles/{bibleId}/chapters/{chapterId}` endpoint.
  //The URL's options replace the demo's own choices.
  const options: ChapterGetParams = {
    contentType: "html",
    includeVerseSpans: true,
    includeTitles: true,
    includeNotes: true,
    ...query.options,
  };
  //The API refuses the whole request if it can't use a Bible in `parallels`, so
  //`withParallels` then makes it again without them and notes why for the panel
  const fetched = await withParallels(query, options, (options) =>
    client.chapters.get(bibleId, chapterId, options),
  );
  const response = fetched.response;
  const chapter = response.data;

  return (
    <>
      <PageHeader
        title={chapter.reference ?? chapter.id}
        bible={bible}
        details={[
          chapter.verseCount !== undefined && `${chapter.verseCount} verses`,
          chapter.id,
        ]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Books", href: `/bibles/${bibleId}/books` },
          { title: chapter.reference ?? chapter.id },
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
                  //Keep the reader's options on the next and previous chapters
                  href: `/bibles/${bibleId}/chapters/${chapter.previous.id}${queryString(fetched.query)}`,
                  label: chapter.previous.id,
                }
              }
              next={
                chapter.next && {
                  href: `/bibles/${bibleId}/chapters/${chapter.next.id}${queryString(fetched.query)}`,
                  label: chapter.next.id,
                }
              }
            />
          </>
        }
      />

      <ExplorerLayout
        result={
          <div className="flex flex-col gap-4">
            <ResultCard
              caption={
                <>
                  Rendered from <code>data.content</code>
                  {options.contentType === "html" && " with scripture-styles"}
                </>
              }
              footer={chapter.copyright}
            >
              <ScriptureContent
                content={chapter.content}
                contentType={options.contentType}
              />
            </ResultCard>
            {/* The same verses from the Bibles named in `parallels`, if any */}
            <ParallelContent data={chapter} contentType={options.contentType} />
          </div>
        }
        request={
          <RequestPanel
            title="Get a chapter"
            request={{
              sdkMethod: "chapters.get",
              path: "/bibles/{bibleId}/chapters/{chapterId}",
              pathParams: { bibleId, chapterId },
              options: fetched.options,
            }}
            query={fetched.query}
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
              field. The query parameters set how that content is formatted:
              change them above and send the request to see the difference. See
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
