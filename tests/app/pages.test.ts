import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

/** Every `page.tsx` under `dir`, as a path from the project root */
const pageFiles = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return pageFiles(path);
    return entry.name === "page.tsx" ? [path] : [];
  });

//Pages render on every request and read the API through the data cache. A page
//with `dynamic = "force-static"` would instead keep its first render until the
//next deploy.
describe("pages", () => {
  it.each(pageFiles("app"))("%s isn't forced static", (file) => {
    expect(readFileSync(join(root, file), "utf8")).not.toMatch(/force-static/);
  });
});
