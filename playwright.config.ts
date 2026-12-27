import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3139";
export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: "node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3139",
    url: baseURL,
    timeout: 120000,
  },
});

