import { BibleListParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { bibleListParamSpec } from "@/utils/apiParams";
import { demoBibles } from "@/utils/demoBibles";
import { PageSearchParams, readQuery } from "@/utils/readQuery";

type BiblesPageProps = {
  searchParams: Promise<PageSearchParams>;
};

/**
 * Bibles page of the application. Provides the list of Bibles this application has access to.
 * The full list of demo bibles can  be found in [demoBibles.ts](../utils/demoBibles.ts).
 *
 * See our [Bibles Guide](https://docs.api.bible/guides/bibles) for more.
 */
export default async function BiblesPage(props: BiblesPageProps) {
  //Read the filters a reader set in the page's URL, such as `?language=eng`
  const query = readQuery(bibleListParamSpec, await props.searchParams);
  const options: BibleListParams = { ...query.options };
  //Fetch bibles from the `/bibles` endpoint, limited to the demo's Bibles with `ids`
  const response = await client.bibles.list({
    ...options,
    ids: demoBibles.map(({ id }) => id),
  });
  const bibles = response.data;

  return (
    <>
      <PageHeader
        title="Available Bibles"
        details={[`${bibles.length} Bibles`]}
        breadcrumbs={[{ title: "Bibles" }]}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={bibles.map((bible) => ({
                title: (
                  <>
                    <span className="font-semibold">{bible.name}</span> (
                    {bible.abbreviation})
                  </>
                ),
                href: `/bibles/${bible.id}`,
                info: bible.id,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List Bibles"
            //Shown without `ids`, so readers see the request they would make for their
            //own Bibles rather than the demo's long list of IDs
            request={{ sdkMethod: "bibles.list", path: "/bibles", options }}
            query={query}
            response={response}
          >
            <p>
              To fetch your list of available Bibles, send a <code>GET</code>{" "}
              request to the endpoint above. It returns every Bible you have
              access to through API.Bible: all Public Domain and Creative
              Commons versions, and any Bibles licensed through a{" "}
              <b>Pro Plan</b> subscription. This demo also sends the{" "}
              <code>ids</code> parameter, left out above, to list only the
              Bibles it shows. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/bibles">Bibles Guide</a>.
            </p>
            <p>
              Tip: Which Bibles you can use depends on your plan. The{" "}
              <b>Starter Plan</b> provides Public Domain and Creative Commons
              versions, while the <b>Pro Plan</b> may include more licensed
              translations. See our{" "}
              <a href="https://api.bible/bibles">Bible Versions Table</a> for
              more information. To narrow the list, set a <code>language</code>,{" "}
              <code>abbreviation</code> or <code>name</code> above and send the
              request.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
