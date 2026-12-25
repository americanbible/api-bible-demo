import { PassageGetParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ParallelContent } from "@/components/ParallelContent";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, withParallels } from "@/utils/api";
import { contentParamSpec } from "@/utils/apiParams";
import { getDemoBible } from "@/utils/getDemoBible";
import { PageSearchParams, readQuery } from "@/utils/readQuery";

type PassagePageProps = {
  params: Promise<{ bibleId: string; passageId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Single passage page. Renders resulting passage verse content.
 *
 * See our [Passages Guide](https://docs.api.bible/guides/passages) for more.
 */
export default async function PassagePage(props: PassagePageProps) {
  const { bibleId, passageId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Read the content options a reader set in the page's URL, such as `?content-type=text`
  const query = readQuery(contentParamSpec, await props.searchParams);
  //Fetch a single passage from the `/bibles/{bibleId}/passages/{passageId}` endpoint.
  //The URL's options replace the demo's own choices.
  const options: PassageGetParams = {
    contentType: "html",
    includeVerseSpans: true,
    ...query.options,
  };
  //The API refuses the whole request if it can't use a Bible in `parallels`, so
  //`withParallels` then makes it again without them and notes why for the panel
  const fetched = await withParallels(query, options, (options) =>
    client.passages.get(bibleId, passageId, options),
  );
  const response = fetched.response;
  const passage = response.data;
  const reference = passage.reference ?? passage.id;

  return (
    <>
      <PageHeader
        title={reference}
        bible={bible}
        details={[
          passage.verseCount !== undefined && `${passage.verseCount} verses`,
          passage.id,
        ]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          { title: "Passages", href: `/bibles/${bibleId}/passages` },
          { title: reference },
        ]}
        actions={
          <LinkButton
            title="Find another passage"
            href={`/bibles/${bibleId}/passages`}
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
              footer={passage.copyright}
            >
              <ScriptureContent
                content={passage.content}
                contentType={options.contentType}
              />
            </ResultCard>
            {/* The same verses from the Bibles named in `parallels`, if any */}
            <ParallelContent data={passage} contentType={options.contentType} />
          </div>
        }
        request={
          <RequestPanel
            title="Get a passage"
            request={{
              sdkMethod: "passages.get",
              path: "/bibles/{bibleId}/passages/{passageId}",
              pathParams: { bibleId, passageId },
              options: fetched.options,
            }}
            query={fetched.query}
            response={response}
          >
            <p>
              To fetch a passage, send a <code>GET</code> request to the
              endpoint above with the <b>Bible ID</b> and <b>Passage ID</b> you
              would like to fetch. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/passages">
                Passages Guide
              </a>
              .
            </p>
            <p>
              A <b>Passage ID</b> can span chapters and books, but the API
              returns only <i>the first 200 verses</i>. When it shortens a
              passage, the <code>id</code> field shows the range it actually
              returned, so a large passage may need to be fetched in smaller
              pieces.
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
