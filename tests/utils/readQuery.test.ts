import { describe, expect, it } from "vitest";
import { contentParamSpec, searchParamSpec } from "@/utils/apiParams";
import { queryString, readQuery } from "@/utils/readQuery";

describe("readQuery", () => {
  it("reads each parameter under the API's name for it", () => {
    const query = readQuery(contentParamSpec, {
      "content-type": "text",
      "include-notes": "false",
      "include-verse-numbers": "true",
    });
    expect(query.options).toEqual({
      contentType: "text",
      includeNotes: false,
      includeVerseNumbers: true,
    });
    expect(query.errors).toEqual([]);
  });

  it("leaves out missing and empty values", () => {
    const query = readQuery(searchParamSpec, {
      range: "GEN",
      sort: "",
      limit: "  ",
    });
    expect(query.options).toEqual({ range: "GEN" });
    expect(query.errors).toEqual([]);
  });

  it("ignores parameters that aren't in the spec", () => {
    expect(readQuery(contentParamSpec, { page: "2" }).options).toEqual({});
  });

  it("uses the first of repeated values", () => {
    expect(
      readQuery(searchParamSpec, { sort: ["canonical", "relevance"] }).options,
    ).toEqual({ sort: "canonical" });
  });

  it("trims text", () => {
    expect(readQuery(searchParamSpec, { range: "  GEN  " }).options).toEqual({
      range: "GEN",
    });
  });

  it("keeps the spec, so the panel can show every parameter", () => {
    expect(readQuery(contentParamSpec, {}).spec).toBe(contentParamSpec);
  });

  it.each([
    ["include-notes", "yes", "must be true or false"],
    ["include-notes", "TRUE", "must be true or false"],
    ["content-type", "htm", "must be html, json or text"],
  ])("rejects %s=%s", (name, value, message) => {
    const query = readQuery(contentParamSpec, { [name]: value });
    expect(query.options).toEqual({});
    expect(query.errors).toEqual([{ name, value, message }]);
  });

  it.each([
    ["limit", "0", "must be a whole number from 1 to 100"],
    ["limit", "101", "must be a whole number from 1 to 100"],
    ["limit", "2.5", "must be a whole number from 1 to 100"],
    ["limit", "1e2", "must be a whole number from 1 to 100"],
    ["offset", "-1", "must be a whole number of at least 0"],
    ["offset", "abc", "must be a whole number of at least 0"],
    ["offset", "99999999999999999999", "must be a whole number of at least 0"],
    ["fuzziness", "3", "must be AUTO, 0, 1 or 2"],
    ["range", "A".repeat(201), "must be at most 200 characters"],
    [
      "range",
      "GEN.1.1 EXO.1.1",
      "must be passage IDs separated by commas, such as GEN.1.1-EXO.1.1",
    ],
  ])("rejects %s=%s", (name, value, message) => {
    const query = readQuery(searchParamSpec, { [name]: value });
    expect(query.options).toEqual({});
    expect(query.errors).toEqual([{ name, value, message }]);
  });

  it.each([
    ["limit", "1", 1],
    ["limit", "100", 100],
    ["offset", "0", 0],
    ["offset", "250", 250],
    ["fuzziness", "0", "0"],
    ["range", "GEN.1.1-EXO.1.1,JHN", "GEN.1.1-EXO.1.1,JHN"],
    ["range", "A".repeat(200), "A".repeat(200)],
  ])("accepts %s=%s", (name, value, expected) => {
    const query = readQuery(searchParamSpec, { [name]: value });
    expect(Object.values(query.options)).toEqual([expected]);
    expect(query.errors).toEqual([]);
  });

  it("keeps the valid values when others are rejected", () => {
    const query = readQuery(searchParamSpec, {
      range: "GEN",
      limit: "500",
      sort: "canonical",
    });
    expect(query.options).toEqual({ range: "GEN", sort: "canonical" });
    expect(query.errors.map(({ name }) => name)).toEqual(["limit"]);
  });
});

describe("queryString", () => {
  it("is empty when the URL set nothing", () => {
    expect(queryString(readQuery(contentParamSpec, {}))).toBe("");
  });

  it("keeps the values the URL set, under the API's names", () => {
    const query = readQuery(contentParamSpec, {
      "content-type": "text",
      "include-notes": "false",
    });
    expect(queryString(query)).toBe("?content-type=text&include-notes=false");
  });

  it("leaves out rejected values", () => {
    const query = readQuery(contentParamSpec, { "content-type": "htm" });
    expect(queryString(query)).toBe("");
  });

  it("applies changes and encodes the values", () => {
    const query = readQuery(searchParamSpec, {
      range: "GEN,EXO",
      offset: "10",
    });
    expect(queryString(query, { offset: 20 })).toBe(
      "?offset=20&range=GEN%2CEXO",
    );
  });
});
