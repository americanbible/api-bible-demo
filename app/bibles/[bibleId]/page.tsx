import { BibleLanguage } from "@/components/BibleLanguage";
import { DetailsList } from "@/components/DetailsList";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { FeatureList, TextBibleFeatures } from "@/components/FeatureList";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { LinkButton } from "@/components/LinkButton";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { client, orNotFound } from "@/utils/api";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata } from "@/utils/pageMetadata";

export const dynamic = "force-static";

/**
 * Labels for a Bible's `type`, which the API sends in lowercase. A type not listed
 * here is shown as the API sent it.
 */
const bibleTypeLabels: Record<string, string> = {
  text: "Text",
  audio: "Audio",
};

/**
 * Formats the API's ISO 8601 timestamps as a date: "November 20, 2026". Uses UTC, so
 * the date doesn't depend on the time zone of the server that renders the page.
 */
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

/**
 * A timestamp from the API as a date, or as the API sent it if it isn't a valid date
 */
const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? timestamp : dateFormat.format(date);
};

type BiblePageProps = {
  params: Promise<{ bibleId: string }>;
};

//The tab's title, from the IDs in the URL (see utils/pageMetadata.ts)
export async function generateMetadata(props: BiblePageProps) {
  const { bibleId } = await props.params;
  return bibleMetadata(bibleId);
}

/**
 * Single Bible page. Renders the Bible's details and links to its books, passages and search.
 *
 * See our [Bibles Guide](https://docs.api.bible/guides/bibles) for more.
 */
export default async function BiblePage(props: BiblePageProps) {
  const { bibleId } = await props.params;

  //Show the 404 page for a Bible that isn't one of the demo Bibles. The API answers
  //403 rather than 404 for a Bible the key can't read, so check this first.
  await getDemoBible(bibleId);
  //Fetch a single bible from the `/bibles/{bibleId}` endpoint
  const response = await orNotFound(client.bibles.get(bibleId));
  const bible = response.data;
  //The API returns a `features` object with each Bible, but the SDK's Bible type doesn't
  //declare it yet, so check that it is an object before reading it
  const features =
    typeof bible.features === "object" && bible.features !== null
      ? (bible.features as TextBibleFeatures)
      : undefined;

  return (
    <>
      <PageHeader
        title={bible.name}
        details={[bible.abbreviation, bible.id]}
        breadcrumbs={[
          { title: "Bibles", href: "/bibles" },
          { title: bible.name },
        ]}
        actions={
          <>
            <LinkButton title="Books" href={`/bibles/${bibleId}/books`} />
            <LinkButton
              title="Find passages"
              href={`/bibles/${bibleId}/passages`}
            />
            <LinkButton title="Search" href={`/bibles/${bibleId}/search`} />
          </>
        }
      />

      <ExplorerLayout
        result={
          <div className="flex flex-col gap-6">
            <ResultCard caption="Selected fields from data">
              <DetailsList
                details={[
                  { term: "Name", description: bible.name },
                  {
                    term: "Local name",
                    description: bible.nameLocal && (
                      <BibleLanguage bible={bible}>
                        {bible.nameLocal}
                      </BibleLanguage>
                    ),
                  },
                  { term: "Abbreviation", description: bible.abbreviation },
                  { term: "Description", description: bible.description },
                  { term: "Language", description: bible.language.name },
                  {
                    term: "Countries",
                    description: bible.countries
                      .map(({ name }) => name)
                      .join(", "),
                  },
                  {
                    term: "Type",
                    description: Object.hasOwn(bibleTypeLabels, bible.type)
                      ? bibleTypeLabels[bible.type]
                      : bible.type,
                  },
                  {
                    term: "Updated",
                    description: (
                      <time dateTime={bible.updatedAt}>
                        {formatDate(bible.updatedAt)}
                      </time>
                    ),
                  },
                ]}
              />
            </ResultCard>
            {features && (
              <ResultCard
                label="Features"
                caption={
                  <>
                    What the Bible&apos;s content contains, from{" "}
                    <code>data.features</code>
                  </>
                }
              >
                <FeatureList features={features} />
              </ResultCard>
            )}
          </div>
        }
        request={
          <RequestPanel
            title="Get a Bible"
            request={{
              sdkMethod: "bibles.get",
              path: "/bibles/{bibleId}",
              pathParams: { bibleId },
            }}
            response={response}
          >
            <p>
              To fetch information about a single Bible, send a <code>GET</code>{" "}
              request to the endpoint above with the <b>Bible ID</b> of the
              Bible you would like to fetch. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/bibles">Bibles Guide</a>.
            </p>
            <p>
              The <code>features</code> object tells you what a Bible contains
              before you fetch its content, such as footnotes or section
              headings. A flag the API leaves out is unknown, not false.
            </p>
            <p>
              Tip: If you are having trouble finding the <b>Bible ID</b> of a
              specific Bible, try{" "}
              <a href="https://docs.api.bible/guides/bibles#fetching-your-available-bibles">
                fetching your available Bibles
              </a>{" "}
              first.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}
