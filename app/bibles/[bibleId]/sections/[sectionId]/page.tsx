import { SectionGetParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { FumsReport } from "@/components/FumsReport";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, orNotFound } from "@/utils/api";
import { getDemoBible } from "@/utils/getDemoBible";

export const dynamic = "force-static";

type SectionPageProps = {
  params: Promise<{ bibleId: string; sectionId: string }>;
};

/**
 * Single section page. Renders resulting section verse content.
 *
 * See our [Sections Guide](https://docs.api.bible/guides/sections) for more.
 */
export default async function SectionPage(props: SectionPageProps) {
  const { bibleId, sectionId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single section from the `/bibles/{bibleId}/sections/{sectionId}` endpoint
  const options: SectionGetParams = {
    contentType: "html",
    includeVerseSpans: true,
  };
  const response = await orNotFound(
    client.sections.get(bibleId, sectionId, options),
  );
  const section = response.data;
  const title = section.title ?? section.id;

  return (
    <>
      <PageHeader
        title={title}
        bible={bible}
        details={[
          section.verseCount !== undefined && `${section.verseCount} verses`,
          section.id,
        ]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          {
            title: "Sections",
            href: `/bibles/${bibleId}/books/${section.bookId}/sections`,
          },
          { title },
        ]}
        actions={
          <Pager
            previous={
              section.previous && {
                href: `/bibles/${bibleId}/sections/${section.previous.id}`,
                label: section.previous.id,
              }
            }
            next={
              section.next && {
                href: `/bibles/${bibleId}/sections/${section.next.id}`,
                label: section.next.id,
              }
            }
          />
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
            footer={section.copyright}
          >
            <ScriptureContent content={section.content} />
            {/* Report this view of the Scripture to FUMS, as API.Bible requires */}
            <FumsReport token={response.meta?.fumsToken} />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Get a section"
            request={{
              sdkMethod: "sections.get",
              path: "/bibles/{bibleId}/sections/{sectionId}",
              pathParams: { bibleId, sectionId },
              options,
            }}
            response={response}
          >
            <p>
              To fetch information and content for a single section, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Section ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/sections">
                Sections Guide
              </a>
              .
            </p>
            <p>
              Tip: This endpoint also returns verse content in the{" "}
              <code>content</code> field. The query parameters set how that
              content is formatted; see our{" "}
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
