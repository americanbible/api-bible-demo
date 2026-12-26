//Writes `tests/apiReference.json`, the snapshot of the API reference that
//`tests/app/requests.test.ts` checks each page's request panel against.
//
//  npm run update-api-reference
//
//It keeps only what the test needs: each operation's path parameters and query
//parameter names. Review the diff before committing it: a change means the API changed.
import { writeFileSync } from "node:fs";

const source = "https://rest.api.bible/v1/swagger.json";
const snapshot = new URL("../tests/apiReference.json", import.meta.url);
const methods = [
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
];

const response = await fetch(source);
if (!response.ok) {
  throw new Error(`${source} answered ${response.status}`);
}
const reference = await response.json();

//Parameters may be written in place or as `{ "$ref": "#/components/parameters/name" }`
const resolve = (parameter) =>
  parameter.$ref
    ? parameter.$ref
        .slice(2)
        .split("/")
        .reduce((node, key) => node[key], reference)
    : parameter;

const operations = {};
for (const [path, pathItem] of Object.entries(reference.paths)) {
  for (const method of methods.filter((method) => pathItem[method])) {
    //An operation's own parameters override its path's parameters of the same name
    const parameters = new Map();
    for (const parameter of [
      ...(pathItem.parameters ?? []),
      ...(pathItem[method].parameters ?? []),
    ].map(resolve)) {
      parameters.set(`${parameter.in} ${parameter.name}`, parameter);
    }
    const names = (location) =>
      [...parameters.values()]
        .filter((parameter) => parameter.in === location)
        .map(({ name }) => name);

    operations[`${method.toUpperCase()} ${path}`] = {
      pathParameters: names("path"),
      queryParameters: names("query"),
    };
  }
}

writeFileSync(
  snapshot,
  JSON.stringify(
    { source, version: reference.info.version, operations },
    null,
    2,
  ) + "\n",
);
console.log(
  `Wrote ${Object.keys(operations).length} operations from ${source} (version ${reference.info.version})`,
);
