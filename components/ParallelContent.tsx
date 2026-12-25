import { Chapter, ContentRenderingParams } from "@americanbible/api-bible-sdk";
import { ResultCard } from "./ResultCard";
import { ScriptureContent } from "./ScriptureContent";

/**
 * The same verses from another Bible. The SDK doesn't give the API's `parallels` a
 * type, because the API adds them only when the request asks for them.
 */
type Parallel = {
  bibleId: string;
  /** In the same format as the response's own `content` */
  content?: Chapter["content"];
  copyright?: string;
};

type ParallelContentProps = {
  /** The response's `data`: a chapter, verse, passage or section */
  data: object;
  /** The `contentType` the content was requested with */
  contentType?: ContentRenderingParams["contentType"];
};

/**
 * Shows the parallels a request named in its `parallels` query parameter, one card for
 * each Bible, with that Bible's copyright. Shows nothing when there are none.
 */
export const ParallelContent = ({
  data,
  contentType,
}: ParallelContentProps) => {
  const parallels = (data as { parallels?: Parallel[] }).parallels ?? [];

  return parallels.map((parallel, index) => (
    <ResultCard
      key={`${parallel.bibleId}-${index}`}
      label={`Parallel from ${parallel.bibleId}`}
      caption={
        <>
          <code>{parallel.bibleId}</code>, rendered from{" "}
          <code>data.parallels[{index}].content</code>
        </>
      }
      footer={parallel.copyright}
    >
      <ScriptureContent content={parallel.content} contentType={contentType} />
    </ResultCard>
  ));
};
