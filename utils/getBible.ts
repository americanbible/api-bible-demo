import { Bible } from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { client } from "./api";

let biblesRequest: Promise<Bible[]> | null = null;

/**
 * Returns a Bible's details, such as its name and abbreviation for page headers.
 *
 * Every page needs these details, but they rarely change. Rather than calling the
 * `/bibles/{bibleId}` endpoint on every page render, every Bible the API key can access
 * is fetched once with a single call to the `/bibles` endpoint and kept in memory for
 * the life of the server. A failed request isn't kept, so the next render tries again.
 *
 * A Bible that isn't in the list shows the 404 page. The API answers 403 both for a
 * Bible the key can't read and for an invalid key, so checking the list is what tells
 * them apart: a bad key fails the list request and surfaces as an error.
 */
export async function getBible(bibleId: string): Promise<Bible> {
  //Fetch every bible the API key can access from the `/bibles` endpoint, once per server
  biblesRequest ??= client.bibles
    .list()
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
