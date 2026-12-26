// @vitest-environment jsdom
import { act, createElement, StrictMode } from "react";
import { createRoot, Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FumsReport } from "@/components/FumsReport";

//Lets React's `act` run effects outside a test renderer
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
const fums = vi.fn();

beforeEach(() => {
  window.fums = fums;
  root = createRoot(document.createElement("div"));
});

afterEach(() => {
  act(() => root.unmount());
  fums.mockReset();
  delete window.fums;
});

//Renders the way `next dev` does, in Strict Mode, which runs each effect twice on mount
const render = (token: string | undefined) =>
  act(() =>
    root.render(
      createElement(StrictMode, null, createElement(FumsReport, { token })),
    ),
  );

const pageShow = (persisted: boolean) =>
  new PageTransitionEvent("pageshow", { persisted });

describe("FumsReport", () => {
  it("reports the token once when the page is shown, also in Strict Mode", () => {
    render("token-1");

    expect(fums).toHaveBeenCalledExactlyOnceWith("trackView", "token-1");
  });

  it("reports nothing for a response without a token", () => {
    render(undefined);

    expect(fums).not.toHaveBeenCalled();
  });

  it("reports nothing more when the page renders again with the same token", () => {
    render("token-1");
    render("token-1");

    expect(fums).toHaveBeenCalledTimes(1);
  });

  it("reports a new token when the page shows other Scripture", () => {
    render("token-1");
    render("token-2");

    expect(fums.mock.calls).toEqual([
      ["trackView", "token-1"],
      ["trackView", "token-2"],
    ]);
  });

  it("reports the same token again on a later visit to the page", () => {
    render("token-1");
    act(() => root.unmount());
    root = createRoot(document.createElement("div"));
    render("token-1");

    expect(fums).toHaveBeenCalledTimes(2);
  });

  it("reports again when the browser restores the page from its back/forward cache", () => {
    render("token-1");
    window.dispatchEvent(pageShow(true));

    expect(fums).toHaveBeenCalledTimes(2);
  });

  it("reports only the current token on a restore after the Scripture changed", () => {
    render("token-1");
    render("token-2");
    window.dispatchEvent(pageShow(true));

    expect(fums.mock.calls).toEqual([
      ["trackView", "token-1"],
      ["trackView", "token-2"],
      ["trackView", "token-2"],
    ]);
  });

  it("reports nothing more on a pageshow that isn't a restore", () => {
    render("token-1");
    window.dispatchEvent(pageShow(false));

    expect(fums).toHaveBeenCalledTimes(1);
  });

  it("stops listening for restores once the page is gone", () => {
    render("token-1");
    act(() => root.unmount());
    root = createRoot(document.createElement("div"));
    window.dispatchEvent(pageShow(true));

    expect(fums).toHaveBeenCalledTimes(1);
  });
});
