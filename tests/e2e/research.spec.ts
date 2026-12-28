import { test, expect } from "@playwright/test";

test("published overview, keyboard disclosure and shareable controls", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("60.25", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("12 eligible of 14 runs")).toBeVisible();
  await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(12);
  await page.getByText("View data table").press("Enter");
  const table = page.getByRole("table", { name: "Performance by run" });
  await expect(table).toBeVisible();
  await page.getByLabel("Show post-dismissal totals").check();
  await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(14);
  await expect(page.getByText("60.25", { exact: true }).first()).toBeVisible();
  await page
    .getByRole("combobox", { name: "Checkpoint", exact: true })
    .selectOption("january");
  await page
    .getByRole("combobox", { name: "Metric", exact: true })
    .selectOption("xpoints");
  await expect(page.getByText(/10 January · xPTS/).first()).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("10 January · Mean xPTS", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/n=2 of 4/).first()).toBeVisible();
});
test("filter, clear and read a dismissal", async ({ page }) => {
  await page.goto("/experiments");
  const search = page.getByLabel("Search", { exact: true });
  await search.fill("Run ");
  await expect(page).toHaveURL("/experiments?q=Run");
  await expect(search).toHaveValue("Run ");
  await search.press("5");
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("sacked");
  await expect(page.getByText(/1 of 14 runs/)).toBeVisible();
  await page.getByRole("link", { name: "Run 5", exact: true }).click();
  await expect(page.getByText(/Post-dismissal club totals/)).toBeVisible();
  await expect(page.getByText("32", { exact: true }).first()).toBeVisible();
  await page.goBack();
  await page.getByText("Clear", { exact: true }).click();
  await page.getByRole("link", { name: "Run 1", exact: true }).click();
  await expect(page.getByText("Not recorded").first()).toBeVisible();
});
test("selection persists across navigation and mobile details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const [slug, mean] of [
    ["farke", "41.50"],
    ["hzu", "49.67"],
  ]) {
    await page
      .getByRole("combobox", { name: "Project", exact: true })
      .selectOption("brentford-fm27-" + slug);
    await expect(page.getByText(mean, { exact: true }).first()).toBeVisible();
  }
  await page.locator(".recharts-bar-rectangle path").nth(1).hover();
  const tooltip = page.locator(".recharts-tooltip-wrapper");
  await expect(tooltip.locator("strong").first()).toHaveText(
    "Hzu 4-2-4 baseline",
  );
  await expect(tooltip).toContainText("Run 18 · Completed");
  await expect(tooltip).toContainText("49");
  await page.getByRole("link", { name: "Experiments", exact: true }).click();
  await expect(page.getByText(/10 of 10 runs/)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 750 });
  for (const n of [22, 26]) {
    await page.getByRole("link", { name: "Run " + n }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Run " + n,
    );
    await expect(page.locator("main dl")).toHaveCount(n === 22 ? 2 : 1);
    if (n === 22) {
      await expect(page.getByText(/Source status · Completed/)).toBeVisible();
      await expect(page.getByText("Sacked", { exact: true })).toBeVisible();
      await expect(page.locator("main dd").first()).toHaveText("10");
    }
    await expect(
      page.getByText(n === 22 ? /20th at dismissal/ : /Planned/).first(),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await page.goBack();
  }
});
test("Farke xG rounds consistently in the summary and configuration table", async ({
  page,
}) => {
  await page.goto("/?project=brentford-fm27-farke&metric=xg");
  await expect(page.getByText("46.14", { exact: true })).toHaveCount(2);
  await expect(
    page.getByRole("table", { name: "Configuration results" }),
  ).toContainText("46.14");
});
test("recover from invalid project and run links", async ({ page }) => {
  await page.goto("/?project=unknown");
  await expect(page.getByText("Project unavailable")).toBeVisible();
  await page.goto("/experiments/invalid");
  await expect(page.getByText("Page not found")).toBeVisible();
});

test("metric sort keeps missing values last and clears an empty search", async ({
  page,
}) => {
  await page.goto("/experiments?sort=metric&order=asc");
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows.nth(1)).toContainText("Run 10");
  await expect(rows.last()).toContainText("Run 8");
  await page
    .getByRole("textbox", { name: "Search" })
    .fill("no such configuration");
  await expect(page.getByText(/No matching runs/)).toBeVisible();
  await page.getByRole("link", { name: "Clear" }).click();
  await expect(rows).toHaveCount(15);
  await expect(page).toHaveURL("/experiments");
});
test("keyboard selection and browser history restore the controls", async ({
  page,
}) => {
  await page.goto("/experiments");
  const sort = page.getByRole("combobox", { name: "Sort by" });
  const order = page.getByRole("combobox", { name: "Order" });
  await expect(
    page.getByRole("button", { name: /^(Open|Apply)$/ }),
  ).toHaveCount(0);
  await sort.selectOption("metric");
  await expect(page).toHaveURL("/experiments?sort=metric");
  await order.focus();
  await order.press("ArrowDown");
  await expect(page).toHaveURL(/order=asc/);
  await expect(order).toBeFocused();
  await page.goBack();
  await expect(order).toHaveValue("desc");
  await page.goForward();
  await expect(order).toHaveValue("asc");
  await page
    .getByRole("combobox", { name: "Project" })
    .selectOption("brentford-fm27-farke");
  await expect(page.getByText(/2 of 2 runs/)).toBeVisible();
  await expect(sort).toHaveValue("metric");
});

test("legacy dashboard bookmarks shorten and defaults return to the root", async ({
  page,
}) => {
  await page.goto("/?project=brentford-fm27&checkpoint=final&metric=points");
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("link", { name: /All experiments/ }),
  ).toHaveAttribute("href", "/experiments");
  const metric = page.getByRole("combobox", { name: "Metric" });
  await metric.selectOption("xg");
  await expect(page).toHaveURL("/?metric=xg");
  await metric.selectOption("points");
  await expect(page).toHaveURL("/");
  await page.goBack();
  await expect(metric).toHaveValue("xg");
  await page.goto("/?project=brentford-fm27-hzu&checkpoint=final&metric=xg");
  await expect(page).toHaveURL("/?project=brentford-fm27-hzu&metric=xg");
  await expect(page.getByRole("combobox", { name: "Project" })).toHaveValue(
    "brentford-fm27-hzu",
  );
});
