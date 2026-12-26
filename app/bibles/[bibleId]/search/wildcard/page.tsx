import { PageSearchParams } from "@/utils/readQuery";
import { SearchResultsPage } from "../_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<PageSearchParams>;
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

  return SearchResultsPage({
    bibleId,
    searchValue: "wo*d",
    searchLink: "wildcard",
    searchParams: await searchParams,
  });
}
