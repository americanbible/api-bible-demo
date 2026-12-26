import {
  BadRequestError,
  createBibleClient,
  NotFoundError,
} from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";

//How often Next.js refreshes a cached API response, in seconds. Next.js serves a
//cached response until a view finds it older than this, then serves it once more
//while it fetches a new one in the background, so a rarely viewed page can show a
//response older than this.
export const API_CACHE_SECONDS = 60 * 60 * 24;

//The oldest a response may be when it is shown, in seconds. API.Bible's terms
//require cached content to be updated at least once every 30 days.
export const API_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

/**
 * Whether `response` was sent by the API more than `seconds` before `now`, going by
 * its `Date` header. A cached response keeps the headers it was sent with. One
 * without a `Date` header counts as new.
 */
export function isOlderThan(
  response: Response,
  seconds: number,
  now = Date.now(),
) {
  const sent = Date.parse(response.headers.get("date") ?? "");
  return now - sent > seconds * 1000;
}

/**
 * Fetches through the Next.js data cache, and fetches again past the cache when
 * the cached response is older than `API_MAX_AGE_SECONDS`. Only successful
 * responses are cached; each URL and API key has its own entry.
 */
const cachedFetch: typeof fetch = async (input, init) => {
  const response = await fetch(input, {
    ...init,
    next: { revalidate: API_CACHE_SECONDS },
  });
  if (!isOlderThan(response, API_MAX_AGE_SECONDS)) return response;
  await response.body?.cancel();
  return fetch(input, { ...init, cache: "no-store" });
};

export const client = createBibleClient({
  apiKey: process.env.API_BIBLE_API_KEY!,
  //Make one attempt per request. By default the SDK makes up to 3 attempts on
  //rate limits and server errors, which multiplies calls when the API is busy.
  retry: { maxAttempts: 1 },
  fetch: cachedFetch,
});

/**
 * Waits for a request for something named in the page's URL, such as a chapter ID, and
 * shows the 404 page if the API says it doesn't exist. The API answers 404 for an
 * unknown ID and 400 for one that isn't well formed, such as `not-a-chapter`.
 */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof BadRequestError) {
      notFound();
    }
    throw error;
  }
}
