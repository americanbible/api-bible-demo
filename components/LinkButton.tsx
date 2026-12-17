import Link from "next/link";
import { ReactNode } from "react";

type LinkButtonProps = {
  title: string;
  href: string;
  /** `primary` for the one main action on a page */
  variant?: "primary" | "secondary";
  /** An icon shown before the title */
  children?: ReactNode;
  /** Replaces the title for screen readers, when the title alone is unclear */
  ariaLabel?: string;
};

const variantClasses = {
  primary: "border-slate-900 bg-slate-900 text-white hover:bg-slate-700",
  secondary: "border-slate-300 bg-white text-slate-900 hover:bg-slate-100",
};

/**
 * Renders a link as a button
 */
export const LinkButton = ({
  title,
  href,
  variant = "secondary",
  children,
  ariaLabel,
}: LinkButtonProps) => {
  return (
    <Link
      href={href}
      //Each page calls the API when it renders, so only load it when the link is clicked
      prefetch={false}
      aria-label={ariaLabel}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap ${variantClasses[variant]}`}
    >
      {children}
      {title}
    </Link>
  );
};
