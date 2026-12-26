import { PageSearchParams } from "@/utils/readQuery";
import { SearchResultsPage } from "../_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<PageSearchParams>;
};

/**
 * Search page. Searches for the passage "John 3:16-19" in the Bible and lists the results.
 *
 * See our [Search Guide](https://docs.api.bible/guides/search) for more.
 */
export default async function NameSearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { bibleId } = await params;

  return SearchResultsPage({
    bibleId,
    searchValue: "John 3:16-19",
    searchLink: "verse-range",
    searchParams: await searchParams,
  });
}
