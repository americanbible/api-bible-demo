import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ParamsTable } from "@/components/explorer/ParamsTable";
import { QueryControl } from "@/components/explorer/QueryControl";
import { contentParamSpec, searchParamSpec } from "@/utils/apiParams";
import { QueryError, QueryParam } from "@/utils/readQuery";

const control = (
  param: QueryParam,
  value?: string,
  error?: QueryError,
): string =>
  renderToStaticMarkup(
    createElement(QueryControl, { id: "c", name: "n", param, value, error }),
  );

const contentType = contentParamSpec.contentType!;
const limit = searchParamSpec.limit!;

describe("QueryControl", () => {
  it("offers not sending a parameter the request left out, naming the API's default", () => {
    expect(control(contentType)).toContain(
      '<option value="" selected="">not sent (html)</option>',
    );
  });

  it("can't unset a parameter the request sent", () => {
    const html = control(contentType, "text");
    expect(html).not.toContain("not sent");
    expect(html).toContain('<option value="text" selected="">');
  });

  it("shows a rejected value in a text box, marked invalid", () => {
    const html = control(limit, undefined, {
      name: "n",
      value: "500",
      message: "must be a whole number from 1 to 100",
    });
    expect(html).toContain('value="500"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="query-n-error"');
  });

  it("isn't marked invalid while it shows the value sent", () => {
    const error = { name: "n", value: "500", message: "must be …" };
    const textBox = control(limit, "10", error);
    expect(textBox).toContain('value="10"');
    expect(textBox).not.toContain("aria-invalid=");
    expect(control(contentType, "html", error)).not.toContain("aria-invalid=");
  });
});

describe("ParamsTable", () => {
  const request = {
    sdkMethod: "search.search",
    path: "/bibles/{bibleId}/search",
    pathParams: { bibleId: "abc" },
    options: { query: "Aaron", limit: 10, offset: 20 },
  } as const;
  //Readers can change limit, but not query, and offset is moved by the pager
  const spec = { limit, offset: searchParamSpec.offset };
  const html = renderToStaticMarkup(
    createElement(ParamsTable, { request, query: { spec, errors: [] } }),
  );

  it("labels a control for each parameter readers can change", () => {
    expect(html).toContain('<label for="query-limit">limit</label>');
    expect(html).toMatch(/<input id="query-limit"[^>]* name="limit"/);
  });

  it("shows the parameters readers can't change as text", () => {
    expect(html).toContain(">query</span></td>");
    expect(html).toContain(">Aaron</td>");
  });

  it("shows offset as text, since the pager moves it", () => {
    expect(html).toContain(">offset</span></td>");
    expect(html).toContain(">20</td>");
    expect(html).not.toContain('name="offset"');
  });
});
