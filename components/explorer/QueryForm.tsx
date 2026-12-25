"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, ReactNode } from "react";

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
export const QueryForm = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams();
    for (const element of event.currentTarget.elements) {
      if (
        !(
          element instanceof HTMLInputElement ||
          element instanceof HTMLSelectElement
        ) ||
        !element.name
      ) {
        continue;
      }
      const value = element.value.trim();
      if (value && (current.has(element.name) || !isUnchanged(element))) {
        next.set(element.name, value);
      }
    }
    const search = next.toString();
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
        {/* The page without parameters in its URL sends its own choices */}
        <Link
          href={pathname}
          prefetch={false}
          scroll={false}
          className={`${buttonClasses} border border-slate-700 text-slate-200 hover:border-slate-500`}
        >
          Reset
        </Link>
      </div>
    </form>
  );
};
