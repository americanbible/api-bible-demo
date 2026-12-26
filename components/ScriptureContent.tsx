import { Chapter, ContentRenderingParams } from "@americanbible/api-bible-sdk";

type ScriptureContentProps = {
  /**
   * A `content` field from the API: an HTML string, plain text, or a list of JSON nodes,
   * depending on the request's `contentType`
   */
  content: Chapter["content"];
  /** The `contentType` the content was requested with. The API's default is `html`. */
  contentType?: ContentRenderingParams["contentType"];
};

const contentClasses = "mx-auto max-w-[42rem] px-5 py-8 sm:px-8";

/**
 * Renders Scripture returned from the API. HTML uses the
 * [scripture-styles](https://npmjs.org/package/scripture-styles) stylesheet, which styles
 * the classes the API puts on paragraphs, headings, verse numbers and notes.
 */
export const ScriptureContent = ({
  content,
  contentType = "html",
}: ScriptureContentProps) => {
  if (Array.isArray(content)) {
    //JSON content is a tree of nodes, which this demo doesn't render
    return (
      <p className="px-5 py-8 text-sm text-slate-600 sm:px-8">
        JSON content isn&apos;t rendered here. See it in the request
        panel&apos;s Response tab.
      </p>
    );
  }

  if (content === undefined) {
    return null;
  }

  if (contentType === "text") {
    return (
      <p
        className={`${contentClasses} font-serif leading-relaxed whitespace-pre-wrap`}
      >
        {content}
      </p>
    );
  }

  return (
    <div
      className={`scripture-styles ${contentClasses}`}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};
