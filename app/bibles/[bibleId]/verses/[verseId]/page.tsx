import { VerseGetParams } from "@americanbible/api-bible-sdk";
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

type VersePageProps = {
  params: Promise<{ bibleId: string; verseId: string }>;
};

/**
 * Single verse page. Renders resulting verse content.
 *
 * See our [Verses Guide](https://docs.api.bible/guides/verses) for more.
 */
export default async function VersePage(props: VersePageProps) {
  const { bibleId, verseId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);
  //Fetch a single verse from the `/bibles/{bibleId}/verses/{verseId}` endpoint
  const options: VerseGetParams = {
    contentType: "html",
    includeVerseSpans: true,
  };
  const response = await orNotFound(
    client.verses.get(bibleId, verseId, options),
  );
  const verse = response.data;
  const reference = verse.reference ?? verse.id;

  return (
    <>
      <PageHeader
        title={reference}
        bible={bible}
        details={[verse.id]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name, href: `/bibles/${bibleId}` },
          {
            title: verse.chapterId,
            href: `/bibles/${bibleId}/chapters/${verse.chapterId}`,
          },
          { title: reference },
        ]}
        actions={
          //A Bible's first verse has an empty `previous` object and its last verse an
          //empty `next`, so check for an ID before linking to either
          <Pager
            previous={
              verse.previous?.id
                ? {
                    href: `/bibles/${bibleId}/verses/${verse.previous.id}`,
                    label: verse.previous.id,
                  }
                : undefined
            }
            next={
              verse.next?.id
                ? {
                    href: `/bibles/${bibleId}/verses/${verse.next.id}`,
                    label: verse.next.id,
                  }
                : undefined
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
            footer={verse.copyright}
          >
            <ScriptureContent content={verse.content} />
            {/* Report this view of the Scripture to FUMS, as API.Bible requires */}
            <FumsReport token={response.meta?.fumsToken} />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="Get a verse"
            request={{
              sdkMethod: "verses.get",
              path: "/bibles/{bibleId}/verses/{verseId}",
              pathParams: { bibleId, verseId },
              options,
            }}
            response={response}
          >
            <p>
              To fetch information and content for a single verse, send a{" "}
              <code>GET</code> request to the endpoint above with the{" "}
              <b>Bible ID</b> and <b>Verse ID</b> you would like to fetch. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/verses">Verses Guide</a>.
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
