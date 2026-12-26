import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";
import { PassageInput } from "./_components/PassageInput";

export const dynamic = "force-static";

type PassagesPageProps = {
  params: Promise<{ bibleId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: PassagesPageProps) {
  const { bibleId } = await props.params;
  return bibleMetadata(bibleId, "Passages");
}

/**
 * Passage selection page. Renders two inputs that allow users to select any given passage.
 *
 * See our [Passages Guide](https://docs.api.bible/guides/passages) for more.
 *
 * *Note: There is no corresponding `/passages` endpoint in the API, this is simply a utility page to assist in passage selection.*
 */
export default async function PassagesPage(props: PassagesPageProps) {
  const { bibleId } = await props.params;

  //Get this bible from the demo bibles, fetched once from the `/bibles` endpoint
  const bible = await getDemoBible(bibleId);

  return (
    <>
      <PageHeader
        title="Find a passage"
        bible={bible}
        breadcrumbs={[{ title: "Passages" }]}
      />

      <ExplorerLayout
        requestLabel="How it works"
        result={
          <ResultCard>
            <PassageInput bibleId={bibleId} />
          </ResultCard>
        }
        request={
          <RequestPanel title="Finding passages">
            <p>
              A passage is any range of verses in the Bible. Passages
              aren&apos;t predefined: each one is named by its <b>Passage ID</b>
              , which is two <b>Verse IDs</b> joined by a <code>-</code>. For
              more information, check out our{" "}
              <a href="https://docs.api.bible/guides/passages">
                Passages Guide
              </a>
              .
            </p>
            <p>
              Tip: If you are having trouble building a <b>Passage ID</b>, try{" "}
              <a href="https://docs.api.bible/guides/verses#fetching-a-single-verse">
                fetching a single verse
              </a>{" "}
              first to make sure the verses you want exist.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
