import { Bible } from "@americanbible/api-bible-sdk";
import Link from "next/link";
import { ReactNode } from "react";
import { BreadcrumbItem, Breadcrumbs } from "./Breadcrumbs";

type PageHeaderProps = {
  /**
   * The path to this page. With `bible`, only the steps below the Bible: the header
   * starts the path with "Bibles" and the Bible's own page.
   */
  breadcrumbs: BreadcrumbItem[];
  title: ReactNode;
  /**
   * The Bible this page reads from, shown in the breadcrumbs and under the title with a
   * link to choose another
   */
  bible?: Bible;
  /**
   * Short facts shown under the title, such as an ID or a verse count. Empty entries
   * are skipped, so a fact the API may leave out can be written as `count && "..."`.
   */
  details?: (string | false | undefined)[];
  /** Links to related pages, usually `LinkButton`s and a `Pager` */
  actions?: ReactNode;
};

/**
 * The top of a page: breadcrumbs, the page's title, the Bible it reads from and links
 * to related pages
 */
export const PageHeader = ({
  breadcrumbs,
  title,
  bible,
  details = [],
  actions,
}: PageHeaderProps) => {
  const facts = details.filter(Boolean);
  const path = bible
    ? [
        { title: "Bibles", href: "/bibles" },
        { title: bible.name, href: `/bibles/${bible.id}` },
        ...breadcrumbs,
      ]
    : breadcrumbs;

  return (
    <header className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-2">
        <Breadcrumbs items={path} />
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {bible && (
          <p className="flex flex-wrap gap-x-2 text-sm">
            <span className="font-medium">
              {bible.name} ({bible.abbreviation})
            </span>
            <Link
              href="/bibles"
              prefetch={false}
              className="text-blue-700 hover:underline"
            >
              Change Bible
            </Link>
          </p>
        )}
        {facts.length > 0 && (
          <p className="text-sm text-slate-600">{facts.join(" · ")}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
};
