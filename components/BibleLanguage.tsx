import { Bible } from "@americanbible/api-bible-sdk";
import { ReactNode } from "react";
import { contentLanguage } from "@/utils/contentLanguage";

type BibleLanguageProps = {
  /** The Bible the text comes from */
  bible: Pick<Bible, "language">;
  className?: string;
  children: ReactNode;
};

/**
 * Marks a short piece of text from a Bible, such as a book name or a reference, as
 * being in the Bible's language, inside the demo's English text. For Scripture itself,
 * see `ScriptureContent`.
 */
export const BibleLanguage = ({
  bible,
  className,
  children,
}: BibleLanguageProps) => {
  return (
    <span {...contentLanguage(bible)} className={className}>
      {children}
    </span>
  );
};
