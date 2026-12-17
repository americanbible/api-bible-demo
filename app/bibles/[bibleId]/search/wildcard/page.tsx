import {
  SearchResultsPage,
  toPageNumber,
} from "../_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

/**
 * Search page. Searches for the word "wo*d", using the global wildcard string, in the Bible and lists the results.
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
    searchValue: "wo*d",
    searchLink: "wildcard",
  });
}
