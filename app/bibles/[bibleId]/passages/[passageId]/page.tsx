import { PassageGetParams } from "@americanbible/api-bible-sdk";
import { BibleLanguage } from "@/components/BibleLanguage";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";
import { client, orNotFound } from "@/utils/api";
import { formatCount } from "@/utils/format";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

type PassagePageProps = {
  params: Promise<{ bibleId: string; passageId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: PassagePageProps) {
  const { bibleId, passageId } = await props.params;
  return bibleMetadata(bibleId, passageId);
}

/**
 * Single passage page. Renders resulting passage verse content.
 *
 * See our [Passages Guide](https://docs.api.bible/guides/passages) for more.
 */
export default async function PassagePage(props: PassagePageProps) {
  const { bibleId, passageId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single passage from the `/bibles/{bibleId}/passages/{passageId}` endpoint
  const options: PassageGetParams = {
    contentType: "html",
    includeVerseSpans: true,
  };
  const response = await orNotFound(
    client.passages.get(bibleId, passageId, options),
  );
  const passage = response.data;
  //The reference is in the Bible's language. The ID shown when there is none is not.
  const reference = passage.reference ? (
    <BibleLanguage bible={bible}>{passage.reference}</BibleLanguage>
  ) : (
    passage.id
  );

  return (
    <>
      <PageHeader
        title={reference}
        bible={bible}
        details={[
          passage.verseCount !== undefined &&
            formatCount(passage.verseCount, "verse", "verses"),
          passage.id,
        ]}
        breadcrumbs={[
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
          <ResultCard
            caption={
              <>
                Rendered from <code>data.content</code> with scripture-styles
              </>
            }
            footer={passage.copyright}
          >
            <ScriptureContent bible={bible} content={passage.content} />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Get a passage"
            request={{
              sdkMethod: "passages.get",
              path: "/bibles/{bibleId}/passages/{passageId}",
              pathParams: { bibleId, passageId },
              options,
            }}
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
