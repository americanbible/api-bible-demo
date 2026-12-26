import { Bible, Chapter } from "@americanbible/api-bible-sdk";
import { contentLanguage } from "@/utils/contentLanguage";

type ScriptureContentProps = {
  /** The Bible the content comes from, which gives its language and direction */
  bible: Pick<Bible, "language">;
  /**
   * A `content` field from the API. It is an HTML string when requested with
   * `contentType: "html"`, and a list of JSON nodes when requested with `"json"`.
   */
  content: Chapter["content"];
};

/**
 * Renders Scripture HTML returned from the API. Leverages the
 * [scripture-styles](https://npmjs.org/package/scripture-styles) stylesheet, which styles
 * the classes the API puts on paragraphs, headings, verse numbers and notes.
 *
 * The text is marked with the Bible's language and direction (see `contentLanguage`),
 * so screen readers read it in that language and right-to-left Scripture, such as
 * Hebrew or Arabic, runs and aligns from the right.
 */
export const ScriptureContent = ({ bible, content }: ScriptureContentProps) => {
  //Pages in this demo request HTML, which is the only format rendered here
  if (typeof content !== "string") {
    return null;
  }

  return (
    <div
      {...contentLanguage(bible)}
      className="scripture-styles mx-auto max-w-[42rem] px-5 py-8 sm:px-8"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};
