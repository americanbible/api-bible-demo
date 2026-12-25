"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, MouseEvent, ReactNode } from "react";

type FieldElement = HTMLInputElement | HTMLSelectElement;

/**
 * Whether a field still has the value the page rendered with
 */
function isUnchanged(field: FieldElement): boolean {
  if (field instanceof HTMLSelectElement) {
    return [...field.options].every(
      (option) => option.selected === option.defaultSelected,
    );
  }
  return field.value === field.defaultValue;
}

export type SentField = {
  name: string;
  value: string;
  /** Whether the reader changed it since the page rendered */
  changed: boolean;
  /** Set for a position in the results, such as `offset` */
  isPosition: boolean;
};

/**
 * The page URL's query for a sent form: each field the reader changed, and each one
 * the URL already had, without empty ones. A position is left out when another field
 * changed, so a new search starts from its first result.
 */
export function nextSearch(
  fields: SentField[],
  current: URLSearchParams,
): URLSearchParams {
  const resultsChanged = fields.some(
    ({ changed, isPosition }) => changed && !isPosition,
  );
  const next = new URLSearchParams();
  for (const { name, value, changed, isPosition } of fields) {
    const keep =
      changed || (current.has(name) && !(isPosition && resultsChanged));
    if (value.trim() && keep) {
      next.set(name, value.trim());
    }
  }
  return next;
}

/**
 * Puts the form's fields back to the values the page rendered with. Reset's link
 * remounts the form only when it goes to another URL, so without this a change not yet
 * sent would stay when the page is already at the reset URL. A click that opens the
 * link elsewhere, such as in a new tab, leaves this page's fields alone.
 */
export function clearChanges(event: MouseEvent<HTMLAnchorElement>) {
  const opensElsewhere =
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey;
  if (!opensElsewhere) {
    event.currentTarget.closest("form")?.reset();
  }
}

const buttonClasses =
  "inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300";

/**
 * The form around the request panel's parameter controls. Sending it reloads the page
 * with the parameters in its URL, where the page reads them.
 *
 * Without JavaScript it is a plain GET form. With it, the URL keeps only the parameters
 * it already had and the ones the reader changed, so it stays short, and the page
 * keeps its scroll position.
 */
type QueryFormProps = {
  /** The query string Reset goes to, such as `?query=love` for a search */
  resetSearch: string;
  children: ReactNode;
};

export const QueryForm = ({ resetSearch, children }: QueryFormProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = [...event.currentTarget.elements]
      .filter(
        (element): element is FieldElement =>
          (element instanceof HTMLInputElement ||
            element instanceof HTMLSelectElement) &&
          element.name !== "",
      )
      .map((field) => ({
        name: field.name,
        value: field.value,
        changed: !isUnchanged(field),
        isPosition: "position" in field.dataset,
      }));
    const search = nextSearch(
      fields,
      new URLSearchParams(window.location.search),
    ).toString();
    router.push(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  return (
    <form method="get" onSubmit={send} className="flex flex-col gap-3">
      {children}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className={`${buttonClasses} bg-blue-600 text-white hover:bg-blue-700`}
        >
          Send request
        </button>
        {/* The page sends its own choices for every parameter not in resetSearch */}
        <Link
          href={pathname + resetSearch}
          prefetch={false}
          scroll={false}
          onClick={clearChanges}
          className={`${buttonClasses} border border-slate-700 text-slate-200 hover:border-slate-500`}
        >
          Reset
        </Link>
      </div>
    </form>
  );
};
