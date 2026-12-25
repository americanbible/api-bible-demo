import { VerseGetParams } from "@americanbible/api-bible-sdk";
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

type VersePageProps = {
  params: Promise<{ bibleId: string; verseId: string }>;
  searchParams: Promise<PageSearchParams>;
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
  //Read the content options a reader set in the page's URL, such as `?content-type=text`
  const query = readQuery(contentParamSpec, await props.searchParams);
  //Fetch a single verse from the `/bibles/{bibleId}/verses/{verseId}` endpoint.
  //The URL's options replace the demo's own choices.
  const options: VerseGetParams = {
    contentType: "html",
    includeVerseSpans: true,
    ...query.options,
  };
  //The API refuses the whole request if it can't use a Bible in `parallels`, so
  //`withParallels` then makes it again without them and notes why for the panel
  const fetched = await withParallels(query, options, (options) =>
    client.verses.get(bibleId, verseId, options),
  );
  const response = fetched.response;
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
                    href: `/bibles/${bibleId}/verses/${verse.previous.id}${queryString(fetched.query)}`,
                    label: verse.previous.id,
                  }
                : undefined
            }
            next={
              verse.next?.id
                ? {
                    href: `/bibles/${bibleId}/verses/${verse.next.id}${queryString(fetched.query)}`,
                    label: verse.next.id,
                  }
                : undefined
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
              footer={verse.copyright}
            >
              <ScriptureContent
                content={verse.content}
                contentType={options.contentType}
              />
            </ResultCard>
            {/* The same verses from the Bibles named in `parallels`, if any */}
            <ParallelContent data={verse} contentType={options.contentType} />
          </div>
        }
        request={
          <RequestPanel
            title="Get a verse"
            request={{
              sdkMethod: "verses.get",
              path: "/bibles/{bibleId}/verses/{verseId}",
              pathParams: { bibleId, verseId },
              options: fetched.options,
            }}
            query={fetched.query}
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
