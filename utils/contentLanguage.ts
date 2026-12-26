import { Bible } from "@americanbible/api-bible-sdk";

/**
 * The HTML `lang` and `dir` attributes for text in a Bible's language
 */
export type ContentLanguage = {
  /** A BCP 47 language tag, or "" when the language isn't known */
  lang: string;
  dir: "ltr" | "rtl" | "auto";
};

/**
 * The `lang` and `dir` attributes for text from a Bible, such as its Scripture, its name,
 * and its book names and references. Spread them onto the element that holds the text:
 * `<span {...contentLanguage(bible)}>`.
 *
 * The page around this text is English (`<html lang="en">`). Without its own `lang`, a
 * screen reader reads Spanish or Hebrew text with English rules, and the browser may pick
 * the wrong font for it.
 *
 * API.Bible names languages with ISO 639-3 codes (`eng`, `heb`), and HTML wants the
 * shortest tag (`en`, `he`). `Intl.getCanonicalLocales` maps one to the other. A script
 * subtag (`sr-Latn`) is added only when the runtime knows the language's usual script and
 * the Bible's script is a different one. A code that isn't a valid tag gives `lang=""`,
 * HTML's value for an unknown language.
 */
export function contentLanguage({
  language,
}: Pick<Bible, "language">): ContentLanguage {
  return {
    lang: languageTag(language.id, language.scriptCode),
    dir: textDirection(language.scriptDirection),
  };
}

function languageTag(code: string, scriptCode?: string | null): string {
  let tag: string | undefined;
  try {
    [tag] = Intl.getCanonicalLocales(code);
  } catch {
    return "";
  }
  //An empty code gives no tag at all
  if (!tag) {
    return "";
  }
  return scriptCode ? withScript(tag, scriptCode) : tag;
}

/**
 * Adds the script to the tag when it isn't the language's usual one. The tag is left as
 * it is when the runtime's locale data doesn't know the usual script, as for many
 * minority languages, or when the script code isn't valid, such as "Latin".
 */
function withScript(tag: string, scriptCode: string): string {
  try {
    const usualScript = new Intl.Locale(tag).maximize().script;
    const locale = new Intl.Locale(tag, { script: scriptCode });
    return !usualScript || locale.script === usualScript
      ? tag
      : locale.toString();
  } catch {
    return tag;
  }
}

function textDirection(
  scriptDirection?: string | null,
): ContentLanguage["dir"] {
  switch (scriptDirection?.toLowerCase()) {
    case "rtl":
      return "rtl";
    case "ltr":
      return "ltr";
    default:
      //Let the browser work it out from the text
      return "auto";
  }
}
