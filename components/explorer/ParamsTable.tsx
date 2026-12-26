import { ApiRequest, queryParams, toQueryName } from "@/utils/apiRequest";
import { QueryError, QueryParam } from "@/utils/readQuery";
import { QueryControl } from "./QueryControl";

/**
 * The query parameters a reader can change, and the values in the page's URL that
 * weren't sent: the `spec` and `errors` of `readQuery`
 */
export type EditableQuery = {
  spec: Partial<Record<string, QueryParam>>;
  errors: readonly QueryError[];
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
 * Whether the panel lets readers change a parameter. A position in a list of results,
 * such as `offset`, is moved by the page's pager instead.
 */
const isEditable = (param: QueryParam) =>
  !(param.type === "integer" && param.isPosition);

/**
 * Every path and query parameter the request sent, and each one readers can change,
 * whether it was sent or not
 */
export const ParamsTable = ({
  request,
  query,
}: {
  request: ApiRequest;
  query?: EditableQuery;
}) => {
  const sent = new Map(queryParams(request));
  const editable: ParamRow[] = Object.entries(query?.spec ?? {}).flatMap(
    ([option, param]) => {
      const name = toQueryName(option);
      return param && isEditable(param)
        ? [{ name, value: sent.get(name), isPath: false, param }]
        : [];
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

const controlId = (name: string) => `query-${name}`;
