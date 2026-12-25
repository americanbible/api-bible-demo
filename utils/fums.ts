/**
 * FUMS, API.Bible's [Fair Use Management System](https://docs.api.bible/resources/fair-use).
 *
 * Each response that contains Scripture (a verse, chapter, section, passage or search)
 * carries a token in `meta.fumsToken`. A web app must send that token to FUMS each time
 * it shows the Scripture, so API.Bible can report to publishers how their Bibles are read.
 *
 * API.Bible's script does the sending. The root layout loads it with `FUMS_SHIM` first,
 * and each page that shows Scripture renders `<FumsReport>` with its response's token.
 */

/** API.Bible's FUMS script. It makes the anonymous device and session IDs itself. */
export const FUMS_SCRIPT_URL = "https://pkg.api.bible/fumsV3.min.js";

/**
 * The shim from the FUMS docs. It runs before the FUMS script loads and queues each
 * `fums(...)` call in `window.fumsData`, which the script sends once it has loaded.
 *
 * This demo has no logged-in users, so it doesn't call `fums("config", { userId })`.
 * An app with users may, with an internal ID that holds no personal data.
 */
export const FUMS_SHIM = `window.fumsData = window.fumsData || [];
window.fums = window.fums || function () { window.fumsData.push(arguments); };`;

declare global {
  interface Window {
    fums?: (
      command: "config" | "trackView" | "trackListen",
      value: unknown,
    ) => void;
  }
}

/** Tells FUMS that the Scripture behind this token was shown once */
export function reportFumsView(fumsToken: string) {
  window.fums?.("trackView", fumsToken);
}
