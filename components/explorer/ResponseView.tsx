import { JsonView } from "./JsonView";

type ResponseViewProps = {
  /** What the SDK returned for the request */
  response?: unknown;
};

/**
 * The response to a page's request
 */
export const ResponseView = ({ response }: ResponseViewProps) => {
  return (
    <>
      {/* utils/api.ts keeps each successful response for API_CACHE_SECONDS */}
      <p className="px-5 pt-4 text-xs text-slate-400">
        Responses are cached for up to a day, so this one may not be fresh from
        the API.
      </p>
      <JsonView value={response} />
    </>
  );
};
