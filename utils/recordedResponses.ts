import { cache } from "react";

/**
 * A response from API.Bible as it came over the wire, before the SDK parsed it
 */
export type RecordedResponse = {
  status: number;
  statusText: string;
  /** The headers worth showing a reader, as `[name, value]` pairs (see `shownHeaders`) */
  headers: [string, string][];
  /** The body exactly as the API sent it */
  body: string;
};

/**
 * The response headers a reader is shown. Only response headers are recorded, so the
 * API key, which is a request header, is never among them. Names are listed rather
 * than filtered out so a header the API adds later isn't shown until someone chooses to.
 */
const SHOWN_HEADERS = [
  "content-type",
  "content-length",
  "date",
  "cache-control",
  "etag",
  "last-modified",
  "retry-after",
];

/**
 * The response's headers that are listed in SHOWN_HEADERS or report the rate limit,
 * in the order the response sent them
 */
export function shownHeaders(headers: Headers): [string, string][] {
  return [...headers].filter(
    ([name]) => SHOWN_HEADERS.includes(name) || name.startsWith("x-ratelimit-"),
  );
}

/**
 * The same text for two URLs that differ only in the order of their query parameters,
 * since the SDK and the request panel may list them in different orders
 */
export function responseKey(url: string): string {
  const key = new URL(url);
  key.searchParams.sort();
  return key.toString();
}

/**
 * The responses recorded while rendering one page, by `responseKey`. React makes a new
 * map for each request to the server, so pages never see each other's responses.
 * Outside a render it makes a new map on each call, so nothing is kept.
 */
const recorded = cache(() => new Map<string, RecordedResponse>());

/**
 * The largest body recorded: the SDK's own limit, `maxResponseBytes`, by default. The
 * SDK rejects a larger response, so there's nothing for the page to show.
 */
const MAX_RECORDED_BYTES = 10 * 1024 * 1024;

/**
 * Records a response the API sent for `url`. It reads a copy of the body, so the
 * response itself can still be read, and records nothing if the body is larger than
 * `maxBytes`. The copy is read before the SDK applies its own limit, so this one
 * stops a large body from being read into memory.
 */
export async function recordResponse(
  url: string,
  response: Response,
  maxBytes = MAX_RECORDED_BYTES,
): Promise<void> {
  const body = await readText(response.clone(), maxBytes);
  if (body === undefined) {
    return;
  }
  recorded().set(responseKey(url), {
    status: response.status,
    statusText: response.statusText,
    headers: shownHeaders(response.headers),
    body,
  });
}

/**
 * The response's body as text, or `undefined` if it is larger than `maxBytes`, in
 * which case reading stops there
 */
async function readText(
  response: Response,
  maxBytes: number,
): Promise<string | undefined> {
  const reader = response.body?.getReader();
  if (!reader) {
    return "";
  }
  //Decoding as the chunks arrive keeps a character split between two chunks whole
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    size += value.byteLength;
    if (size > maxBytes) {
      //Not awaited: a copy's cancel settles only when the response itself has been
      //read, which the SDK does after this returns
      reader.cancel().catch(() => {});
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

/**
 * The response recorded for `url` during this render, if the page requested it
 */
export function findResponse(url: string): RecordedResponse | undefined {
  return recorded().get(responseKey(url));
}

/**
 * When the API sent the response, from its `Date` header. A response replayed from the
 * Next.js data cache keeps the header, so this is when the API answered, not when the
 * page was rendered.
 */
export function sentAt({ headers }: RecordedResponse): Date | undefined {
  const date = headers.find(([name]) => name === "date")?.[1];
  const time = date ? new Date(date) : undefined;
  return time && !Number.isNaN(time.getTime()) ? time : undefined;
}

/**
 * The body as a value, if it is JSON
 */
export function parseBody({ body }: RecordedResponse): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
}
