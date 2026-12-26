"use client";

import { useEffect, useRef } from "react";
import { reportFumsView } from "@/utils/fums";

type FumsReportProps = {
  /** The response's `meta.fumsToken`. Responses without Scripture have none. */
  token: string | undefined;
};

/**
 * Reports a view of the page's Scripture to FUMS from the browser, once each time the
 * page is shown, including when the browser restores it from its back/forward cache.
 * It renders nothing.
 *
 * It runs in the browser, not on the server, so a page served from a cache still
 * reports each view.
 */
export const FumsReport = ({ token }: FumsReportProps) => {
  //In development, React runs each effect twice on mount. The ref keeps that to one
  //report, and a new visit to the page mounts a new component, which reports again.
  const reported = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!token) {
      return;
    }
    if (reported.current !== token) {
      reported.current = token;
      reportFumsView(token);
    }

    //Going back to a page can restore it from the browser's back/forward cache, which
    //shows it again without mounting it again
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        reportFumsView(token);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [token]);

  return null;
};
