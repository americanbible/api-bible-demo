import { ReactNode } from "react";
import {
  API_BASE_URL,
  ApiRequest,
  curlCommand,
  queryParams,
  toQueryName,
  requestUrl,
  sdkSnippet,
} from "@/utils/apiRequest";
import { codeColors } from "@/utils/codeColors";
import { CodeLanguage, highlight } from "@/utils/highlight";
import { QueryParam, QueryError } from "@/utils/readQuery";
import { findResponse } from "@/utils/recordedResponses";
import { CopyButton } from "./CopyButton";
import { QueryControl, QueryErrors } from "./QueryControl";
import { QueryForm } from "./QueryForm";
import { ResponseView } from "./ResponseView";
import { Tab, Tabs } from "./Tabs";

/**
 * The query parameters a reader can change, and the values in the page's URL that
 * weren't sent: the `spec` and `errors` of `readQuery`
 */
export type EditableQuery = {
  spec: object;
  errors: readonly QueryError[];
};

type RequestPanelProps = {
  title: string;
  /** The request this page made. Pages that make no request leave it out. */
  request?: ApiRequest;
  /**
   * The query parameters readers can change, from `readQuery`. The controls show the
   * values in `request.options`, which are the ones sent.
   */
  query?: EditableQuery;
  /**
   * What the SDK returned for the request. The Response tab shows the response as the
   * API sent it, recorded by `client` in utils/api.ts, and falls back to this.
   */
  response?: unknown;
  /** How the request works, with links to the guides */
  children: ReactNode;
};

/**
 * Explains the API request behind a page: the URL it called, its parameters, how it
 * works, and the same request as curl, as SDK code and as the response it returned.
 */
export const RequestPanel = ({
  title,
  request,
  query,
  response,
  children,
}: RequestPanelProps) => {
  return (
    <section
      aria-label="API request"
      className="rounded-2xl bg-slate-900 text-slate-200"
    >
      <div className="flex flex-col gap-4 p-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            How it works
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">{title}</h2>
        </div>

        {request && (
          <>
            <RequestUrl request={request} />
            {query ? (
              //A new key on each request resets the controls to the values sent
              <QueryForm
                key={requestUrl(request)}
                resetSearch={resetSearch(request, query)}
              >
                <QueryErrors errors={query.errors} />
                <ParamsTable request={request} query={query} />
              </QueryForm>
            ) : (
              <ParamsTable request={request} />
            )}
          </>
        )}

        {/* Styles the explanation's links, code and bold text for the dark panel */}
        <div className="flex flex-col gap-3 text-sm leading-relaxed text-slate-300 [&_a]:text-blue-300 [&_a]:underline [&_a:hover]:text-blue-200 [&_b]:font-semibold [&_b]:text-white [&_code]:font-mono [&_code]:text-amber-200">
          {children}
        </div>
      </div>

      {request && <RequestExamples request={request} response={response} />}
    </section>
  );
};

/**
 * The request's method and path, with each path parameter's value highlighted
 */
const RequestUrl = ({ request }: { request: ApiRequest }) => {
  //Splitting on a capture group keeps the parameter names at the odd indexes
  const parts = request.path.split(/\{(\w+)\}/);

  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950 py-2.5 pr-3 pl-2.5">
      <span className="rounded-md bg-green-400 px-2 py-0.5 font-mono text-xs font-medium text-green-950">
        GET
      </span>
      <code className="min-w-0 flex-1 font-mono text-[0.8125rem] leading-relaxed break-all text-slate-200">
        <span className="text-slate-400">{API_BASE_URL}</span>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <span key={i} className="text-blue-300">
              {request.pathParams?.[part] ?? `{${part}}`}
            </span>
          ) : (
            part
          ),
        )}
      </code>
      <CopyButton
        text={requestUrl(request)}
        label="Copy request URL"
        className="min-h-6 shrink-0"
      />
    </div>
  );
};

type ParamRow = {
  name: string;
  /** The value sent, or `undefined` if the request left the parameter out */
  value?: string;
  isPath: boolean;
  /** Set for a parameter readers can change */
  param?: QueryParam;
};

/**
 * Every path and query parameter the request sent, and each one readers can change,
 * whether it was sent or not
 */
const ParamsTable = ({
  request,
  query,
}: {
  request: ApiRequest;
  query?: EditableQuery;
}) => {
  const sent = new Map(queryParams(request));
  const editable = Object.entries(query?.spec ?? {}).map(
    ([option, param]: [string, QueryParam]) => {
      const name = toQueryName(option);
      return { name, value: sent.get(name), isPath: false, param };
    },
  );
  const rows: ParamRow[] = [
    ...Object.entries(request.pathParams ?? {}).map(([name, value]) => ({
      name,
      value,
      isPath: true,
    })),
    ...editable,
    //Options the page sends that readers can't change
    ...[...sent]
      .filter(([name]) => !editable.some((row) => row.name === name))
      .map(([name, value]) => ({ name, value, isPath: false })),
  ];

  if (rows.length === 0) {
    return null;
  }

  return (
    <table className="w-full text-[0.8125rem]">
      <thead>
        <tr className="text-left text-slate-400">
          <th scope="col" className="pb-1.5 font-medium">
            Parameter
          </th>
          <th scope="col" className="pb-1.5 font-medium">
            Value
          </th>
        </tr>
      </thead>
      <tbody className="font-mono text-xs">
        {rows.map(({ name, value, isPath, param }) => (
          <tr key={name} className="border-t border-slate-800">
            <td className="py-1.5 pr-4 align-middle whitespace-nowrap">
              {param ? (
                <label htmlFor={controlId(name)}>{name}</label>
              ) : (
                <span className={isPath ? "text-blue-300" : ""}>{name}</span>
              )}
              {isPath && (
                <span className="ml-2 font-sans text-slate-400">path</span>
              )}
            </td>
            <td className="py-1.5 break-all">
              {param ? (
                <QueryControl
                  id={controlId(name)}
                  name={name}
                  param={param}
                  value={value}
                  error={query?.errors.find((error) => error.name === name)}
                />
              ) : (
                value
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

/**
 * The query string Reset goes to: only the parameters the page needs to make its
 * request, such as search's `query`, so the page sends its own choices for the rest
 */
export function resetSearch(request: ApiRequest, query: EditableQuery): string {
  const sent = new Map(queryParams(request));
  const search = new URLSearchParams();
  for (const [option, param] of Object.entries(query.spec) as [
    string,
    QueryParam,
  ][]) {
    const value = sent.get(toQueryName(option));
    if (param.type === "text" && param.isRequired && value) {
      search.set(toQueryName(option), value);
    }
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

const controlId = (name: string) => `query-${name}`;

type RequestExamplesProps = {
  request: ApiRequest;
  response?: unknown;
};

/**
 * The request as curl and as SDK code, and the response it returned
 */
const RequestExamples = ({ request, response }: RequestExamplesProps) => {
  const tabs: Tab[] = [
    {
      id: "curl",
      label: "cURL",
      content: <CodeBlock code={curlCommand(request)} language="shellscript" />,
    },
    {
      id: "sdk",
      label: "JavaScript SDK",
      content: <CodeBlock code={sdkSnippet(request)} language="javascript" />,
    },
  ];
  //The API's own response, if this render requested it, else what the SDK returned
  const recorded = findResponse(requestUrl(request));
  if (recorded || response !== undefined) {
    tabs.push({
      id: "response",
      label: "Response",
      content: <ResponseView recorded={recorded} response={response} />,
    });
  }

  return (
    <div className="border-t border-slate-800">
      <Tabs
        label="Request examples"
        tabs={tabs}
        listClassName="border-b border-slate-800 px-3"
        tabClassName="min-h-11 border-b-2 border-transparent px-3 text-[0.8125rem] font-medium text-slate-400 hover:text-slate-200 aria-selected:border-blue-400 aria-selected:text-white"
      />
    </div>
  );
};

/**
 * Code with syntax highlighting, colored on the server
 */
const CodeBlock = async ({
  code,
  language,
}: {
  code: string;
  language: CodeLanguage;
}) => {
  //Highlighting only adds color, so if it fails, log why and show the code in one color
  const lines = await highlight(code, language).catch((error) => {
    console.error(`Couldn't highlight ${language} code`, error);
    return code
      .split("\n")
      .map((line) =>
        line ? [{ content: line, color: codeColors.text, offset: 0 }] : [],
      );
  });

  return (
    <div className="relative">
      <CopyButton
        text={code}
        label="Copy code"
        className="absolute top-3 right-3 rounded-md bg-slate-800 px-2 py-1"
      />
      <pre className="p-5 pr-20 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap wrap-anywhere">
        <code>
          {lines.map((tokens, i) => (
            <span key={i} className="block">
              {tokens.map((token, j) => (
                <span key={j} style={{ color: token.color }}>
                  {token.content}
                </span>
              ))}
              {/* A space keeps an empty line's height */}
              {tokens.length === 0 && " "}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};
