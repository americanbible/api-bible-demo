import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  //The search page takes any query in its URL, so the example searches that had pages
  //of their own now link to it. These keep links to the old pages working.
  async redirects() {
    return [
      ["name", "Aaron"],
      ["single-wildcard", "l?ve"],
      ["wildcard", "wo*d"],
      ["verse-range", "John 3:16-19"],
    ].map(([page, query]) => ({
      source: `/bibles/:bibleId/search/${page}`,
      destination: `/bibles/:bibleId/search?query=${encodeURIComponent(query)}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
