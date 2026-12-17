import { Chapter } from "@americanbible/api-bible-sdk";

type ScriptureContentProps = {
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
 */
export const ScriptureContent = ({ content }: ScriptureContentProps) => {
  //Pages in this demo request HTML, which is the only format rendered here
  if (typeof content !== "string") {
    return null;
  }

  return (
    <div
      className="scripture-styles mx-auto max-w-[42rem] px-5 py-8 sm:px-8"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};
