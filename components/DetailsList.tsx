import { ReactNode } from "react";

type Detail = { term: string; description: ReactNode };

type DetailsListProps = {
  details: Detail[];
};

/**
 * Pairs of labels and values, such as the fields of a Bible or a book. Fields the API
 * left empty are skipped.
 */
export const DetailsList = ({ details }: DetailsListProps) => {
  const filled = details.filter(
    ({ description }) =>
      description !== null && description !== undefined && description !== "",
  );

  return (
    <dl className="divide-y divide-slate-100 px-5 text-sm">
      {filled.map(({ term, description }) => (
        <div
          key={term}
          className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]"
        >
          <dt className="text-slate-500">{term}</dt>
          <dd className="text-slate-900">{description}</dd>
        </div>
      ))}
    </dl>
  );
};
