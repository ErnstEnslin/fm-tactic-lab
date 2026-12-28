import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "../src/types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
assert(url && key && key.startsWith("sb_publishable_"), "Check .env.local");
const origin = "http://127.0.0.1:3000";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL,
  headless: false,
});

try {
  // Use a fresh context. Never persist credentials, cookies or browser traces.
  const page = await browser.newPage();
  await page.goto(origin + "/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  console.log(
    "Sign in with the confirmed non-admin account within five minutes.",
  );
  await page.waitForURL(/\/(admin|login\?denied=1)$/, { timeout: 300_000 });
  await expect(page).toHaveURL(origin + "/login?denied=1");
  await expect(page.getByText(/Access denied/)).toBeVisible();

  // A redirect alone could be caused by an expired session. Verify identity
  // and access through the same publishable client used by the application.
  const client = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => page.context().cookies(origin),
      setAll: () => {},
    },
  });
  const identity = await client.auth.getUser();
  assert(
    identity.data.user && !identity.error,
    "Expected an authenticated user",
  );
  const admin = await client.rpc("is_admin");
  assert(!admin.error && admin.data === false, "Expected is_admin() = false");
  const members = await client.from("admin_users").select("user_id").limit(1);
  assert(!members.error && members.data.length === 0, "Allowlist exposed");
  const drafts = await client
    .from("projects")
    .select("id")
    .eq("published", false);
  assert(
    !drafts.error && drafts.data.length === 0,
    "Unpublished project exposed",
  );
  console.log("Verified session, non-admin membership and filtered reads.");

  for (const path of [
    "/admin",
    "/admin/projects",
    "/admin/configurations",
    "/admin/runs/new",
    "/admin/runs/unknown",
  ]) {
    await page.goto(origin + path);
    await expect(page).toHaveURL(origin + "/login?denied=1");
    await expect(page.getByText(/Access denied/)).toBeVisible();
  }
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(origin + "/login");
  await page.goto(origin + "/admin");
  await expect(page).toHaveURL(origin + "/login");
  console.log("Five admin routes denied. Sign-out verified.");
} finally {
  await browser.close();
}
