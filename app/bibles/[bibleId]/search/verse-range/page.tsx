import {
  SearchResultsPage,
  toPageNumber,
} from "../_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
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
  const { page } = await searchParams;

  return SearchResultsPage({
    bibleId,
    page: toPageNumber(page),
    searchValue: "John 3:16-19",
    searchLink: "verse-range",
  });
}
