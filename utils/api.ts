import {
  BadRequestError,
  createBibleClient,
  NotFoundError,
} from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";

export const client = createBibleClient({
  apiKey: process.env.API_BIBLE_API_KEY!,
  //Make one attempt per request. By default the SDK makes up to 3 attempts on
  //rate limits and server errors, which multiplies calls when the API is busy.
  retry: { maxAttempts: 1 },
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
