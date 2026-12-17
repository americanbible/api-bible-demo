import { ReactNode } from "react";

/**
 * A text Bible's `features` object: what its content contains. Each true/false flag is
 * `true` when the feature appears anywhere in the Bible, and `divineName` says how the
 * divine name is marked. A flag the API leaves out is unknown, never `false`.
 */
export type TextBibleFeatures = Partial<{
  footnotes: boolean;
  crossReferences: boolean;
  sectionHeadings: boolean;
  poetry: boolean;
  wordsOfJesus: boolean;
  divineName: "marked" | "smallCaps" | "none";
  introductions: boolean;
  verseRanges: boolean;
  verseSegments: boolean;
  mappedVerses: boolean;
}>;

/**
 * Each text flag, in the order of the API reference, with its description from there
 */
const flags: { name: keyof TextBibleFeatures; description: ReactNode }[] = [
  {
    name: "footnotes",
    description: (
      <>
        Has footnotes, endnotes or study notes (returned with{" "}
        <code>include-notes=true</code>)
      </>
    ),
  },
  {
    name: "crossReferences",
    description: "Has cross-references, including extended cross references",
  },
  {
    name: "sectionHeadings",
    description: (
      <>
        Has section headings (returned with <code>include-titles=true</code>)
      </>
    ),
  },
  { name: "poetry", description: "Has poetry line formatting" },
  {
    name: "wordsOfJesus",
    description: "Marks the words of Jesus (red-letter text)",
  },
  {
    name: "divineName",
    description: "How the divine name (e.g. LORD) is marked",
  },
  {
    name: "introductions",
    description: (
      <>
        Has book introductions with text beyond the book title (chapter IDs such
        as <code>GEN.intro</code>)
      </>
    ),
  },
  {
    name: "verseRanges",
    description:
      "Has bridged verses, where one verse ID covers several verse numbers",
  },
  {
    name: "verseSegments",
    description: (
      <>
        Has verse segments, whose IDs end in a letter (e.g.{" "}
        <code>GEN.1.1a</code>)
      </>
    ),
  },
  {
    name: "mappedVerses",
    description: (
      <>
        Some verse IDs were renumbered from the Bible&apos;s own numbering;{" "}
        <code>use-org-id</code> returns the original numbering
      </>
    ),
  },
];

const divineNameLabels = {
  marked: "Marked",
  smallCaps: "Small caps",
  none: "Not marked",
};

const statusClasses = {
  yes: "bg-green-50 text-green-800 border-green-200",
  no: "bg-slate-50 text-slate-600 border-slate-200",
  unknown: "bg-amber-50 text-amber-800 border-amber-200",
};

/**
 * The label shown for a flag's value, and how it is colored
 */
function status(value: TextBibleFeatures[keyof TextBibleFeatures]) {
  if (value === undefined)
    return { label: "Unknown", tone: "unknown" as const };
  if (typeof value === "string") {
    return {
      label: divineNameLabels[value] ?? value,
      tone: value === "none" ? ("no" as const) : ("yes" as const),
    };
  }
  return value
    ? { label: "Yes", tone: "yes" as const }
    : { label: "No", tone: "no" as const };
}

type FeatureListProps = {
  features: TextBibleFeatures;
};

/**
 * Lists every text Bible feature flag with its value, showing a flag the API left out
 * as unknown
 */
export const FeatureList = ({ features }: FeatureListProps) => {
  if (Object.keys(features).length === 0) {
    return (
      <p className="px-5 py-4 text-sm text-slate-600">
        This Bible&apos;s features aren&apos;t known yet, so the API returns{" "}
        <code className="font-mono text-[0.8125rem]">features: {"{}"}</code>.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {flags.map(({ name, description }) => {
        const { label, tone } = status(features[name]);
        return (
          <li key={name} className="flex items-start gap-4 px-5 py-3">
            <span
              className={`mt-0.5 w-24 shrink-0 rounded-md border px-2 py-0.5 text-center text-xs font-medium ${statusClasses[tone]}`}
            >
              {label}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <code className="font-mono text-[0.8125rem] text-slate-900">
                {name}
              </code>
              <p className="text-sm text-slate-600 [&_code]:font-mono [&_code]:text-[0.8125rem] [&_code]:whitespace-nowrap">
                {description}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
