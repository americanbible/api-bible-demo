import { describe, expect, it } from "vitest";
import { contentLanguage } from "@/utils/contentLanguage";

//Only the fields `contentLanguage` reads. The SDK's Bible type has more.
const languageOf = (
  id: string,
  scriptCode?: string | null,
  scriptDirection?: string | null,
) =>
  contentLanguage({
    language: { id, name: "", scriptCode, scriptDirection },
  } as Parameters<typeof contentLanguage>[0]);

describe("contentLanguage", () => {
  it.each([
    ["eng", "Latn", "LTR", "en", "ltr"],
    ["spa", "Latn", "LTR", "es", "ltr"],
    ["heb", "Hebr", "RTL", "he", "rtl"],
    ["arb", "Arab", "RTL", "ar", "rtl"],
    ["cmn", "Hans", "LTR", "zh", "ltr"],
    ["cak", "Latn", "LTR", "cak", "ltr"],
  ])(
    "maps %s in %s to the shortest tag",
    (id, script, direction, lang, dir) => {
      expect(languageOf(id, script, direction)).toEqual({ lang, dir });
    },
  );

  it.each([
    ["srp", "Latn", "sr-Latn"],
    ["cmn", "Hant", "zh-Hant"],
    ["aze", "Arab", "az-Arab"],
  ])(
    "adds the script of %s when it isn't the usual one (%s)",
    (id, script, lang) => {
      expect(languageOf(id, script, "LTR").lang).toBe(lang);
    },
  );

  it("keeps the language when the script code isn't valid", () => {
    expect(languageOf("srp", "Latin", "LTR")).toEqual({
      lang: "sr",
      dir: "ltr",
    });
  });

  it("leaves the script off when the runtime doesn't know the language's usual one", () => {
    expect(languageOf("tlh", "Latn", "LTR").lang).toBe("tlh");
  });

  it("uses the language alone when the script isn't known", () => {
    expect(languageOf("eng", null, "LTR")).toEqual({ lang: "en", dir: "ltr" });
  });

  it("reads the direction in either case", () => {
    expect(languageOf("heb", "Hebr", "rtl").dir).toBe("rtl");
  });

  it("lets the browser find the direction when the API doesn't give it", () => {
    expect(languageOf("eng", "Latn", null).dir).toBe("auto");
    expect(languageOf("eng", "Latn", "TTB").dir).toBe("auto");
  });

  it.each(["not a code", ""])(
    "marks the language as unknown for the code %j",
    (id) => {
      expect(languageOf(id, "Latn", "LTR")).toEqual({ lang: "", dir: "ltr" });
    },
  );
});
