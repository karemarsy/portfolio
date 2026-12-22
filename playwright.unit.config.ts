import { defineConfig } from "@playwright/test";

/** Pure-function specs: no browser page and no web server. */
export default defineConfig({
  testDir: "./tests/unit",
  reporter: "list",
});
