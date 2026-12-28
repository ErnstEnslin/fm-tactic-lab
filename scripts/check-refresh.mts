import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import {
  combineChunks,
  createChunks,
  stringFromBase64URL,
  stringToBase64URL,
} from "@supabase/ssr";
import { z } from "zod";

const origin = "http://127.0.0.1:3000";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL,
  headless: false,
});

try {
  const page = await browser.newPage();
  const context = page.context();
  await page.goto(origin + "/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  console.log("Sign in with the owner account within five minutes.");
  await page.waitForURL(origin + "/admin", { timeout: 300_000 });
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 850 });
  const admin = page.getByRole("link", { name: "Admin", exact: true });
  const signIn = page.getByRole("link", { name: "Owner sign in" });
  await expect(admin).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(origin + "/about");
  await page.reload();
  await expect(admin).toBeVisible();
  await expect(signIn).toHaveCount(0);
  await admin.click();
  await expect(page).toHaveURL(origin + "/admin");

  // Only adjust the SDK's local expiry hint in this isolated browser.
  // Never change signed tokens, the host clock or the project's Auth settings.
  const name = (await context.cookies(origin))
    .find((c) => /^sb-.+-auth-token(\.0)?$/.test(c.name))
    ?.name.replace(/\.0$/, "");
  assert(name, "Missing Supabase session cookie");
  const session = async (key: string) => {
    const cookies = await context.cookies(origin);
    const raw = await combineChunks(
      key,
      (part) => cookies.find((c) => c.name === part)?.value,
    );
    assert(raw && raw.startsWith("base64-"), "Expected an SSR session");
    return z
      .looseObject({
        expires_at: z.number(),
        access_token: z.string(),
        refresh_token: z.string(),
      })
      .parse(JSON.parse(stringFromBase64URL(raw.slice(7))));
  };
  const before = await session(name);
  const expired =
    "base64-" +
    stringToBase64URL(
      JSON.stringify({
        ...before,
        expires_at: Math.floor(Date.now() / 1000) - 60,
      }),
    );
  await context.addCookies(
    createChunks(name, expired).map(({ name, value }) => ({
      url: origin,
      name,
      value,
    })),
  );
  assert((await session(name)).expires_at * 1000 < Date.now());

  const response = await page.goto(origin + "/admin/projects");
  await expect(page).toHaveURL(origin + "/admin/projects");
  assert(
    response?.ok() && response.headers()["cache-control"]?.includes("no-store"),
  );
  const after = await session(name);
  assert(after.expires_at * 1000 > Date.now(), "Expiry was not renewed");
  assert(
    after.access_token !== before.access_token,
    "Access token was not replaced",
  );
  assert(
    after.refresh_token !== before.refresh_token,
    "Refresh token was not rotated",
  );
  await page.reload();
  await expect(page).toHaveURL(origin + "/admin/projects");
  await expect(admin).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(origin + "/login");
  await expect(signIn).toBeVisible();
  await expect(admin).toHaveCount(0);
  await page.goto(origin + "/admin");
  await expect(page).toHaveURL(origin + "/login");
  console.log(
    "Session renewed, both tokens rotated, private route reloaded and logout verified.",
  );
} finally {
  await browser.close();
}
