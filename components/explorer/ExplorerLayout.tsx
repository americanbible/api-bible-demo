"use client";

import { ReactNode, useState } from "react";

type View = "result" | "request";

type ExplorerLayoutProps = {
  /** What the page shows from the API: Scripture, a list, a form */
  result: ReactNode;
  /** The request behind the page, usually a `RequestPanel` */
  request: ReactNode;
  /** Names the request side on narrow screens, for pages that make no request */
  requestLabel?: string;
};

/**
 * Lays out a page's result beside the request that produced it. Wide screens show
 * both, with the request kept in view while the result scrolls. Narrow screens show
 * one at a time, with a switch at the top.
 */
export const ExplorerLayout = ({
  result,
  request,
  requestLabel = "Request",
}: ExplorerLayoutProps) => {
  const [view, setView] = useState<View>("result");
  const views: { id: View; label: string }[] = [
    { id: "result", label: "Result" },
    { id: "request", label: requestLabel },
  ];

  return (
    <>
      {/* The negative margins match the padding of <main> in app/layout.tsx, so the bar spans the screen */}
      <div
        role="group"
        aria-label="Show result or request"
        className="sticky top-0 z-10 -mx-4 mb-4 grid grid-cols-2 gap-1 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden"
      >
        {views.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="min-h-10 rounded-lg text-sm font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div className={view === "result" ? "" : "hidden lg:block"}>
          {result}
        </div>
        {/* Scrolls on its own when it is taller than the window, so all of it stays reachable */}
        <div
          className={`lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:rounded-2xl ${view === "request" ? "" : "hidden lg:block"}`}
        >
          {request}
        </div>
      </div>
    </>
  );
};
