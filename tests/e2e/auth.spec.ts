import { expect, test } from "@playwright/test";

test("visitor navigation shows the sign-in link on desktop and mobile", async ({
  page,
}) => {
  const response = await page.request.get("/api/owner");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({ owner: false });
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "Main" });
  const signIn = nav.getByRole("link", { name: "Owner sign in" });
  await expect(signIn).toHaveAttribute("href", "/login");
  await expect(nav.getByRole("link", { name: "Admin" })).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(signIn).toBeVisible();
  await expect(nav.getByRole("link", { name: "Admin" })).toHaveCount(0);
});

test("invalid credentials leave admin routes protected", async ({ page }) => {
  // Only contact a configured Auth service when explicitly requested.
  test.skip(process.env.TEST_SUPABASE_AUTH !== "1", "Requires Supabase Auth");
  await page.goto("/login");
  await page.getByLabel("Email").fill("auth-check@example.invalid");
  await page.getByLabel("Password").fill("deliberately-invalid");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByText("Sign in failed. Please try again."),
  ).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login$/);
});

test("signed-out visitors are redirected on direct admin visits", async ({
  page,
}) => {
  for (const path of [
    "/admin",
    "/admin/projects",
    "/admin/configurations",
    "/admin/runs/new",
    "/admin/runs/unknown",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { name: "Owner sign in" }),
    ).toBeVisible();
  }
});
