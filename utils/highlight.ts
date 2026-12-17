//Fails the build if a client component imports this file, which would send Shiki and
//its grammars to the browser
import "server-only";
import {
  createHighlighterCore,
  type HighlighterCore,
  type ThemedToken,
  type ThemeRegistration,
} from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import javascript from "shiki/langs/javascript.mjs";
import shellscript from "shiki/langs/shellscript.mjs";
import { codeColors } from "./codeColors";

export type CodeLanguage = "javascript" | "shellscript";

/**
 * The docs site's code theme (apps/docs/src/lib/code-blocks.mjs in api-bible-portal),
 * with the colors in codeColors.ts. Scopes not listed here, such as strings, keep the
 * text color.
 */
const theme: ThemeRegistration = {
  name: "api-bible-dark",
  type: "dark",
  fg: codeColors.text,
  settings: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: codeColors.comment },
    },
    {
      scope: [
        "keyword.control",
        "storage.type",
        "storage.modifier",
        "keyword.operator.new",
        "variable.language",
      ],
      settings: { foreground: codeColors.keyword },
    },
    {
      scope: ["entity.name.function", "support.function", "entity.name.tag"],
      settings: { foreground: codeColors.function },
    },
    {
      scope: [
        "keyword.operator",
        "storage.type.function.arrow",
        "variable.other.constant",
        "variable.other.property",
        "meta.object-literal.key",
        "support.type.property-name",
        "entity.other.attribute-name",
        "constant.other.option",
      ],
      settings: { foreground: codeColors.property },
    },
  ],
};

/**
 * The highlighter, created on first use and shared by every page the server renders.
 * The development server loads this module again after each edit, so Shiki may warn
 * there that it has more than one highlighter.
 */
let highlighter: Promise<HighlighterCore> | null = null;

/**
 * Splits code into lines of colored tokens. Runs on the server only, so no highlighting
 * code is sent to the browser.
 */
export async function highlight(
  code: string,
  language: CodeLanguage,
): Promise<ThemedToken[][]> {
  //Loads only the two languages this app shows, with Shiki's JavaScript regex engine
  //rather than its WebAssembly one
  highlighter ??= createHighlighterCore({
    themes: [theme],
    langs: [javascript, shellscript],
    engine: createJavaScriptRegexEngine(),
  }).catch((error) => {
    //Don't keep a failed start, so the next render tries again
    highlighter = null;
    throw error;
  });

  return (await highlighter).codeToTokensBase(code, {
    lang: language,
    theme: theme.name,
  });
}
