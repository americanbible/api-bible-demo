import { searchMetadata } from "@/utils/pageMetadata";
import {
  SearchResultsPage,
  toPageNumber,
} from "../_components/SearchResultsPage";

type SearchPageProps = {
  params: Promise<{ bibleId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const searchValue = "l?ve";

//The tab's title (see utils/pageMetadata.ts)
export async function generateMetadata({
  params,
  searchParams,
}: SearchPageProps) {
  const { bibleId } = await params;
  const { page } = await searchParams;
  return searchMetadata(bibleId, toPageNumber(page), searchValue);
}

/**
 * Search page. Searches for the word "l?ve", using the single wildcard string, in the Bible and lists the results.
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
    searchValue,
    searchLink: "single-wildcard",
  });
}
