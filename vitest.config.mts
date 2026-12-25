import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

//Unit tests live in `tests/`, at the same path as the file they test:
//`utils/apiRequest.ts` is tested by `tests/utils/apiRequest.test.ts`.
//They run in Node and make no calls to the API. A test that needs a browser starts
//with `// @vitest-environment jsdom`.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    //`utils/api.ts` makes its client on import and needs a key. It is not a real one.
    env: { API_BIBLE_API_KEY: "test-api-key" },
  },
});
