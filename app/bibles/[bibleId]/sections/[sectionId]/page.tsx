import { SectionGetParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ParallelContent } from "@/components/ParallelContent";
import { Pager } from "@/components/Pager";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, withParallels } from "@/utils/api";
import { contentParamSpec } from "@/utils/apiParams";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, queryString, readQuery } from "@/utils/readQuery";

type SectionPageProps = {
  params: Promise<{ bibleId: string; sectionId: string }>;
  searchParams: Promise<PageSearchParams>;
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
  //Read the content options a reader set in the page's URL, such as `?content-type=text`
  const query = readQuery(contentParamSpec, await props.searchParams);
  //Fetch a single section from the `/bibles/{bibleId}/sections/{sectionId}` endpoint.
  //The URL's options replace the demo's own choices.
  const options: SectionGetParams = {
    contentType: "html",
    includeVerseSpans: true,
    ...query.options,
  };
  //The API refuses the whole request if it can't use a Bible in `parallels`, so
  //`withParallels` then makes it again without them and notes why for the panel
  const fetched = await withParallels(query, options, (options) =>
    client.sections.get(bibleId, sectionId, options),
  );
  const response = fetched.response;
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
                href: `/bibles/${bibleId}/sections/${section.previous.id}${queryString(fetched.query)}`,
                label: section.previous.id,
              }
            }
            next={
              section.next && {
                href: `/bibles/${bibleId}/sections/${section.next.id}${queryString(fetched.query)}`,
                label: section.next.id,
              }
            }
          />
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
              footer={section.copyright}
            >
              <ScriptureContent
                content={section.content}
                contentType={options.contentType}
              />
            </ResultCard>
            {/* The same verses from the Bibles named in `parallels`, if any */}
            <ParallelContent data={section} contentType={options.contentType} />
          </div>
        }
        request={
          <RequestPanel
            title="Get a section"
            request={{
              sdkMethod: "sections.get",
              path: "/bibles/{bibleId}/sections/{sectionId}",
              pathParams: { bibleId, sectionId },
              options: fetched.options,
            }}
            query={fetched.query}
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
              content is formatted: change them above and send the request to
              see the difference. See our{" "}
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
