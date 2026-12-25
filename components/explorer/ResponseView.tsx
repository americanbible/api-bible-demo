import { STATUS_CODES } from "node:http";
import { toJsonLines } from "@/utils/jsonLines";
import { parseBody, RecordedResponse, sentAt } from "@/utils/recordedResponses";
import { fullLimits, JsonView, shortLimits } from "./JsonView";

const timeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "UTC",
});

type ResponseViewProps = {
  /** The response as the API sent it, if it was recorded during this render */
  recorded?: RecordedResponse;
  /** What the SDK returned, shown when no response was recorded */
  response?: unknown;
};

/**
 * The response to a page's request: its status, headers and body as the API sent
 * them, or else what the SDK returned
 */
export const ResponseView = ({ recorded, response }: ResponseViewProps) => {
  if (!recorded) {
    return (
      <>
        {/* utils/api.ts keeps each successful response for API_CACHE_SECONDS */}
        <p className="px-5 pt-4 text-xs text-slate-400">
          Responses are cached for up to a day, so this one may not be fresh
          from the API.
        </p>
        <JsonView value={response} />
      </>
    );
  }

  const { status, statusText, headers, body } = recorded;
  const sent = sentAt(recorded);
  const value = parseBody(recorded);
  const isShortened =
    value !== undefined &&
    toJsonLines(value, shortLimits).some((line) => line.note);

  return (
    <div className="flex flex-col gap-3 pt-4">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 text-xs text-slate-400">
        <span
          className={`rounded-md px-2 py-0.5 font-mono font-medium ${
            status < 400
              ? "bg-green-400 text-green-950"
              : "bg-amber-300 text-amber-950"
          }`}
        >
          {status} {statusText || STATUS_CODES[status]}
        </span>
        {/* utils/api.ts keeps each successful response for API_CACHE_SECONDS, and a
            kept response is replayed with the API's own Date header */}
        <span>
          {sent ? (
            <>
              Fetched from the API at{" "}
              <time dateTime={sent.toISOString()}>
                {timeFormat.format(sent)} UTC
              </time>
              .
            </>
          ) : (
            "Fetched from the API."
          )}{" "}
          Responses are kept for up to a day.
        </span>
      </p>

      {headers.length > 0 && (
        <table className="mx-5 text-xs">
          <caption className="sr-only">Response headers</caption>
          <tbody className="font-mono">
            {headers.map(([name, headerValue]) => (
              <tr key={name} className="border-t border-slate-800">
                <th
                  scope="row"
                  className="py-1 pr-4 text-left font-normal whitespace-nowrap text-slate-400"
                >
                  {name}
                </th>
                <td className="py-1 break-all text-slate-200">{headerValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {value === undefined ? (
        <pre className="p-5 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap wrap-anywhere">
          {body}
        </pre>
      ) : (
        <div>
          {/* Works without JavaScript. The whole body is sent with the page, open or
              closed, and the shortened view is hidden while it is open. */}
          {isShortened && (
            <details className="group peer border-t border-slate-800">
              <summary className="min-h-11 cursor-pointer px-5 py-3 text-[0.8125rem] font-medium text-blue-300 hover:text-blue-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300">
                <span className="group-open:hidden">
                  Show the whole response
                </span>
                <span className="hidden group-open:inline">
                  Show it shortened
                </span>
              </summary>
              <JsonView value={value} limits={fullLimits} />
            </details>
          )}
          <div className="peer-open:hidden">
            <JsonView value={value} />
          </div>
        </div>
      )}
    </div>
  );
};
