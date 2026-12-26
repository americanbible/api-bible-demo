import { Bible } from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { client } from "./api";
import { demoBibleIds } from "./demoBibles";

let biblesRequest: Promise<Bible[]> | null = null;

/**
 * Returns a Bible's details, such as its name and abbreviation for page headers.
 * This is the one place that decides which Bibles this app shows.
 *
 * Every page needs these details, but they rarely change. Rather than calling the
 * `/bibles/{bibleId}` endpoint on every page render, the app's Bibles are fetched once
 * with a single call to the `/bibles` endpoint and kept in memory for the life of the
 * server. A failed request isn't kept, so the next render tries again.
 *
 * The app's Bibles are the demo's list in [demoBibles.ts](./demoBibles.ts), or every
 * Bible the API key can access when `SHOW_ALL_BIBLES` is `true`. Any other Bible shows
 * the 404 page. The API answers 403 both for a Bible the key can't read and for an
 * invalid key, so checking the list is what tells them apart: a bad key fails the list
 * request and surfaces as an error.
 *
 * The list isn't refreshed. A Bible added to the key appears after a restart, and a
 * Bible removed from the key shows an error page, not the 404 page, until then.
 */
export async function getBible(bibleId: string): Promise<Bible> {
  //Turn away other bibles without calling the API when the app is limited to the demo's
  if (demoBibleIds && !demoBibleIds.includes(bibleId)) {
    notFound();
  }

  //Fetch this app's bibles from the `/bibles` endpoint, once per server
  biblesRequest ??= client.bibles
    .list({ ids: demoBibleIds })
    .then(({ data }) => data)
    .catch((error) => {
      biblesRequest = null;
      throw error;
    });

  const bible = (await biblesRequest).find(({ id }) => id === bibleId);
  if (!bible) {
    notFound();
  }

  return bible;
}
