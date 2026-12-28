import { test, expect } from "@playwright/test";
test("published comparison retains its reference across selection changes", async ({
  page,
}) => {
  await page.goto("/compare");
  await expect(page.locator("select[name=project] option:checked")).toHaveText(
    "Brentford — Standard 4-2-3-1",
  );
  const table = page.getByRole("table");
  await expect(table).toContainText("-11.25");
  await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(2);
  await page.locator("select[name=a]").selectOption("controlled-possession");
  await expect(table).toContainText("Controlled possession");
  await expect(table).toContainText("-11.25");
  await page.locator("select[name=c]").selectOption("balanced-tackling");
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await page.locator("select[name=d]").selectOption("shorter-passing");
  await expect(table.locator("tbody tr")).toHaveCount(4);
  await page.goBack();
  await expect(page.locator("select[name=d]")).toHaveValue("");
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await page.locator("select[name=checkpoint]").press("End");
  await expect(page.getByRole("heading", { name: /10 January/ })).toBeVisible();
  await page.locator("select[name=metric]").selectOption("xga");
  await expect(page.getByText("Lower is better.")).toBeVisible();
  await page
    .locator("select[name=project]")
    .selectOption("brentford-fm27-farke");
  await expect(page.getByText("Two configurations needed")).toBeVisible();
  await expect(page).not.toHaveURL(/controlled-possession/);
  await page.locator("select[name=project]").selectOption("brentford-fm27-hzu");
  await expect(
    page.getByRole("heading", { name: "10 January · Mean xGA" }),
  ).toBeVisible();
  await expect(table).toContainText("Hzu 4-2-4 baseline");
});
test("mobile recovery and empty comparison", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/compare?a=hzu-baseline");
  await page.getByText("Reset comparison").press("Enter");
  await expect(page.getByRole("table")).toContainText("-11.25");
  await page.goto(
    "/compare?a=shorter-passing&b=balanced-defensive-behaviour&excluded=yes",
  );
  await expect(page.getByText(/No eligible values for this/)).toBeVisible();
  await expect(page.getByRole("table")).toContainText("n=0 of 1");
  for (const path of [
    "/compare?project=brentford-fm27-hzu",
    "/methodology",
    "/about",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("article").or(page.getByRole("table")),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
});
