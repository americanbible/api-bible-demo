// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { FUMS_SHIM, reportFumsView } from "@/utils/fums";

afterEach(() => {
  delete window.fums;
  delete (window as { fumsData?: unknown }).fumsData;
});

describe("FUMS_SHIM", () => {
  it("queues calls in window.fumsData until the FUMS script loads", () => {
    window.eval(FUMS_SHIM);
    reportFumsView("token-1");

    const queued = (window as unknown as { fumsData: IArguments[] }).fumsData;
    expect(queued.map((call) => Array.from(call))).toEqual([
      ["trackView", "token-1"],
    ]);
  });

  it("keeps the FUMS script's fums function if the script loaded first", () => {
    const fums = vi.fn();
    window.fums = fums;
    window.eval(FUMS_SHIM);

    expect(window.fums).toBe(fums);
  });
});

describe("reportFumsView", () => {
  it("sends the token as a trackView", () => {
    window.fums = vi.fn();
    reportFumsView("token-1");

    expect(window.fums).toHaveBeenCalledExactlyOnceWith("trackView", "token-1");
  });

  it("does nothing when neither the shim nor the script has loaded", () => {
    expect(() => reportFumsView("token-1")).not.toThrow();
  });
});
