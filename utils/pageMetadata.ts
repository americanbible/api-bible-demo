import { Metadata } from "next";
import { getDemoBible } from "./getDemoBible";

/**
 * The `<title>` of a page in a Bible: "{label} · {Bible abbreviation}", or the Bible's
 * name when there is no label. The root layout adds "| API.Bible Demo".
 *
 * Labels use IDs from the page's URL (`GEN.1`) rather than names the page fetches, and
 * the Bible comes from the demo Bibles fetched once per server, so a title makes no API
 * call of its own.
 */
export async function bibleMetadata(
  bibleId: string,
  label?: string,
): Promise<Metadata> {
  const bible = await getDemoBible(bibleId);
  //The SDK allows a Bible without an abbreviation. Its name stands in for one.
  return {
    title: label
      ? `${label} · ${bible.abbreviation || bible.name}`
      : bible.name,
  };
}

/**
 * The tab's title for a page of search results: "Search “Aaron”, page 2 · engKJV".
 * `page` is zero-based, as in the search pages' `?page=` parameter, and the first page
 * has no page number.
 */
export function searchMetadata(
  bibleId: string,
  page: number,
  searchValue: string,
): Promise<Metadata> {
  const label = `Search “${searchValue}”`;
  return bibleMetadata(
    bibleId,
    page > 0 ? `${label}, page ${page + 1}` : label,
  );
}
