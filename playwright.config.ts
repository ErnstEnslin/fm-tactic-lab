import { defineConfig } from "@playwright/test";

// Next.js permits one dev process per checkout. Reuse only on explicit request.
const reuseDev = process.env.PLAYWRIGHT_REUSE_DEV === "1";
const baseURL = reuseDev ? "http://localhost:3000" : "http://127.0.0.1:3139";
export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: reuseDev
    ? undefined
    : {
        command:
          "node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3139",
        url: baseURL,
        timeout: 120000,
      },
});
