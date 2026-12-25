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
