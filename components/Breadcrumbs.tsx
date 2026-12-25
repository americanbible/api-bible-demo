import Link from "next/link";
import { ReactNode } from "react";

export type BreadcrumbItem = { title: ReactNode; href?: string };

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

/**
 * Renders breadcrumbs, allowing users to backtrack as they navigate the site.
 * The last item is the current page.
 */
export const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-slate-500">
        {items.map(({ title, href }, i) => {
          const isCurrent = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {isCurrent ? (
                <span aria-current="page" className="text-slate-900">
                  {title}
                </span>
              ) : href ? (
                <Link
                  href={href}
                  prefetch={false}
                  className="text-slate-600 hover:text-slate-900 hover:underline"
                >
                  {title}
                </Link>
              ) : (
                <span>{title}</span>
              )}
              {!isCurrent && <span aria-hidden>/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
