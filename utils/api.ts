import {
  BadRequestError,
  createBibleClient,
  NotFoundError,
} from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { recordResponse } from "./recordedResponses";

//How long an API response is kept in the Next.js data cache, in seconds
export const API_CACHE_SECONDS = 60 * 60 * 24;

export const client = createBibleClient({
  apiKey: process.env.API_BIBLE_API_KEY!,
  //Make one attempt per request. By default the SDK makes up to 3 attempts on
  //rate limits and server errors, which multiplies calls when the API is busy.
  retry: { maxAttempts: 1 },
  //Pages render on every request, so each successful response is kept for a day
  //rather than calling the API again. Errors aren't kept. Each URL and API key has
  //its own entry. Each response is also recorded for the page's Response tab.
  fetch: async (input, init) => {
    const response = await fetch(input, {
      ...init,
      next: { revalidate: API_CACHE_SECONDS },
    });
    await recordResponse(
      input instanceof Request ? input.url : String(input),
      response,
    );
    return response;
  },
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
