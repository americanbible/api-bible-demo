import { ReactNode } from "react";
import { API_CACHE_SECONDS, API_MAX_AGE_SECONDS } from "@/utils/api";
import {
  API_BASE_URL,
  ApiRequest,
  curlCommand,
  queryParams,
  requestUrl,
  sdkSnippet,
} from "@/utils/apiRequest";
import { codeColors } from "@/utils/codeColors";
import { CodeLanguage, highlight } from "@/utils/highlight";
import { CopyButton } from "./CopyButton";
import { JsonView } from "./JsonView";
import { Tab, Tabs } from "./Tabs";

type RequestPanelProps = {
  title: string;
  /** The request this page made. Pages that make no request leave it out. */
  request?: ApiRequest;
  /** What the SDK returned for the request, shown in the Response tab */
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
            <ParamsTable request={request} />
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

/**
 * Every path and query parameter the request sent
 */
const ParamsTable = ({ request }: { request: ApiRequest }) => {
  const rows = [
    ...Object.entries(request.pathParams ?? {}).map(([name, value]) => ({
      name,
      value,
      isPath: true,
    })),
    ...queryParams(request).map(([name, value]) => ({
      name,
      value,
      isPath: false,
    })),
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
        {rows.map(({ name, value, isPath }) => (
          <tr key={name} className="border-t border-slate-800">
            <td className="py-1.5 pr-4 align-top whitespace-nowrap">
              <span className={isPath ? "text-blue-300" : ""}>{name}</span>
              {isPath && (
                <span className="ml-2 font-sans text-slate-400">path</span>
              )}
            </td>
            <td className="py-1.5 break-all">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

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
  if (response !== undefined) {
    tabs.push({
      id: "response",
      label: "Response",
      content: (
        <>
          <p className="px-5 pt-4 text-xs text-slate-400">
            {`Responses are cached and refreshed about every ${API_CACHE_SECONDS / 3600} hours, so this one may not be fresh from the API. On a page that hasn't been viewed lately it can be older, but never more than ${API_MAX_AGE_SECONDS / 86400} days old.`}
          </p>
          <JsonView value={response} />
        </>
      ),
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
