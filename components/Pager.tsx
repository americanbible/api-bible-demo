import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type PagerLink = { href: string; label: string };

type PagerProps = {
  previous?: PagerLink;
  next?: PagerLink;
};

const linkClasses =
  "inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium";

/**
 * Links to the previous and next pages in a sequence, such as chapters or search results
 */
export const Pager = ({ previous, next }: PagerProps) => {
  return (
    <nav aria-label="Previous and next" className="flex gap-2">
      {previous && (
        <Link
          href={previous.href}
          prefetch={false}
          aria-label={`${previous.label} (previous)`}
          className={`${linkClasses} border-slate-300 bg-white text-slate-900 hover:bg-slate-100`}
        >
          <ChevronLeft size={16} aria-hidden />
          {previous.label}
        </Link>
      )}
      {next && (
        <Link
          href={next.href}
          prefetch={false}
          aria-label={`${next.label} (next)`}
          className={`${linkClasses} border-slate-900 bg-slate-900 text-white hover:bg-slate-700`}
        >
          {next.label}
          <ChevronRight size={16} aria-hidden />
        </Link>
      )}
    </nav>
  );
};
