import { ReactNode } from "react";

type ResultCardProps = {
  /** Names the card for screen readers. Give each card on a page its own name. */
  label?: string;
  /** Says where the card's content comes from: "From data.content" */
  caption?: ReactNode;
  children: ReactNode;
  /** Shown below the content, such as a copyright notice */
  footer?: ReactNode;
};

/**
 * The white card that holds what a page shows from the API
 */
export const ResultCard = ({
  label = "Result",
  caption,
  children,
  footer,
}: ResultCardProps) => {
  return (
    <section
      aria-label={label}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      {caption && (
        <p className="border-b border-slate-100 px-5 py-3 text-[0.8125rem] text-slate-500 [&_code]:font-mono [&_code]:text-slate-700">
          {caption}
        </p>
      )}
      {children}
      {footer && (
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          {footer}
        </div>
      )}
    </section>
  );
};
