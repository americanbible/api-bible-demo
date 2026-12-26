import { ApiRequest, queryParams } from "@/utils/apiRequest";

/**
 * Every path and query parameter the request sent
 */
export const ParamsTable = ({ request }: { request: ApiRequest }) => {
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
