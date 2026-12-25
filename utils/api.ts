import {
  ApiError,
  AuthError,
  BadRequestError,
  ContentRenderingParams,
  createBibleClient,
  NotFoundError,
} from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { Query } from "./readQuery";

//How long an API response is kept in the Next.js data cache, in seconds
export const API_CACHE_SECONDS = 60 * 60 * 24;

export const client = createBibleClient({
  apiKey: process.env.API_BIBLE_API_KEY!,
  //Make one attempt per request. By default the SDK makes up to 3 attempts on
  //rate limits and server errors, which multiplies calls when the API is busy.
  retry: { maxAttempts: 1 },
  //Pages render on every request, so each successful response is kept for a day
  //rather than calling the API again. Errors aren't kept. Each URL and API key has
  //its own entry.
  fetch: (input, init) =>
    fetch(input, { ...init, next: { revalidate: API_CACHE_SECONDS } }),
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

/**
 * What `withParallels` fetched, and the options and query to show for it
 */
type ParallelsResult<Options, Response> = {
  response: Response;
  /** The options of the request whose response this is */
  options: Options;
  /** The page's query, with an error for `parallels` if the API refused them */
  query: Query<Options>;
};

/**
 * Like `orNotFound`, for a request that may name other Bibles in `parallels`. An unknown
 * Bible there, or one the API key can't use, fails the whole request with a 400, 403 or
 * 404, the same errors as an unknown chapter. So when a request with parallels fails
 * that way, it is made once more without them. If that one succeeds, the page shows it,
 * and the request panel says the API refused the parallels and why. If it fails too,
 * the error was about the page's own request, and `orNotFound` handles it.
 */
export async function withParallels<
  Options extends ContentRenderingParams,
  Response,
>(
  query: Query<Options>,
  options: Options,
  request: (options: Options) => Promise<Response>,
): Promise<ParallelsResult<Options, Response>> {
  const { parallels, ...withoutParallels } = options;
  try {
    return { response: await request(options), options, query };
  } catch (error) {
    const refused =
      error instanceof NotFoundError ||
      error instanceof BadRequestError ||
      error instanceof AuthError;
    if (!parallels?.length || !refused) {
      return {
        response: await orNotFound(Promise.reject(error)),
        options,
        query,
      };
    }

    const sent = withoutParallels as Options;
    const response = await orNotFound(request(sent));
    //Links from the page, such as the next chapter, leave the refused parallels out
    const queryOptions: Partial<Options> = { ...query.options };
    delete queryOptions.parallels;
    return {
      response,
      options: sent,
      query: {
        ...query,
        options: queryOptions,
        errors: [
          ...query.errors,
          {
            name: "parallels",
            value: parallels.join(","),
            message: `${refusal(error)}, so the request was sent again without it`,
          },
        ],
      },
    };
  }
}

/**
 * "was refused by the API (404: Bible not found)"
 */
const refusal = (error: ApiError) =>
  `was refused by the API (${error.statusCode}${error.message ? `: ${error.message}` : ""})`;
