import { BibleListParams } from "@americanbible/api-bible-sdk";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { demoBibleIds } from "@/utils/demoBibles";

export const dynamic = "force-static";

/**
 * Bibles page of the application. Provides the list of Bibles this application has access to:
 * the demo's Bibles in [demoBibles.ts](../../utils/demoBibles.ts), or every Bible the API key
 * can access when the `SHOW_ALL_BIBLES` environment variable is `true`.
 *
 * See our [Bibles Guide](https://docs.api.bible/guides/bibles) for more.
 */
export default async function BiblesPage() {
  //Fetch bibles from the `/bibles` endpoint. `ids` limits them to the demo's Bibles,
  //and is undefined when `SHOW_ALL_BIBLES` is `true`.
  const options: BibleListParams = { ids: demoBibleIds };
  const response = await client.bibles.list(options);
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
            request={{ sdkMethod: "bibles.list", path: "/bibles", options }}
            response={response}
          >
            <p>
              To fetch your list of available Bibles, send a <code>GET</code>{" "}
              request to the endpoint above. It returns every Bible you have
              access to through API.Bible: all Public Domain and Creative
              Commons versions, and any Bibles licensed through a{" "}
              <b>Pro Plan</b> subscription. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/bibles">Bibles Guide</a>.
            </p>
            {demoBibleIds && (
              <p>
                This demo also sends the <code>ids</code> parameter, to list
                only a short set of Bibles. Running your own copy? Set{" "}
                <code>SHOW_ALL_BIBLES=true</code> in <code>.env</code> to list
                every Bible your API key can access.
              </p>
            )}
            <p>
              Tip: Which Bibles you can use depends on your plan. The{" "}
              <b>Starter Plan</b> provides Public Domain and Creative Commons
              versions, while the <b>Pro Plan</b> may include more licensed
              translations. See our{" "}
              <a href="https://api.bible/bibles">Bible Versions Table</a> for
              more information.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
