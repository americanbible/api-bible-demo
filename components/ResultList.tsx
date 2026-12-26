import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

type ResultListItem = {
  title: ReactNode;
  href: string;
  /** A second line, usually the item's ID */
  info?: string;
};

type ResultListProps = {
  items: ResultListItem[];
  emptyMessage?: string;
};

/**
 * A list of items returned from the API, each linking to its own page
 */
export const ResultList = ({
  items,
  emptyMessage = "No items available for this Bible.",
}: ResultListProps) => {
  if (items.length === 0) {
    return <p className="px-5 py-4 text-sm text-slate-600">{emptyMessage}</p>;
  }

  return (
    <ul className="divide-y divide-slate-100">
      {items.map(({ title, href, info }) => (
        <li key={href}>
          <Link
            href={href}
            //Each page calls the API when it renders, so only load it when the link is clicked
            prefetch={false}
            //The card around the list clips anything outside it, so the focus ring goes inside
            className="flex items-center gap-4 px-5 py-3.5 hover:bg-blue-50 focus-visible:-outline-offset-2"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="text-slate-900">{title}</div>
              {info && (
                <p className="font-mono text-xs text-slate-600">{info}</p>
              )}
            </div>
            <ChevronRight
              size={16}
              aria-hidden
              className="shrink-0 text-slate-400"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
};
