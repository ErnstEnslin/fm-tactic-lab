import { test, expect } from "@playwright/test";

test("layout and keyboard navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page
    .locator(".project-banner img")
    .evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      await document.fonts.ready;
    });

  for (const width of [320, 375, 768, 1024, 1440, 1890]) {
    await page.setViewportSize({ width, height: 850 });
    // A vertical scrollbar can reduce the space available for page content.
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    const banner = await page.locator(".project-banner").boundingBox();
    const board = await page
      .getByRole("region", { name: "Project totals" })
      .boundingBox();
    expect(banner!.y + banner!.height).toBeCloseTo(board!.y, 0);
    const summary = await page
      .getByRole("heading", { name: "Baseline summary" })
      .boundingBox();
    const recent = await page
      .getByRole("heading", { name: "Recent runs" })
      .boundingBox();
    expect(summary!.y + summary!.height).toBeLessThan(recent!.y);
    const baseline = page.locator(".scoreboard .figure").first();
    expect(
      await baseline.evaluate(
        (element) =>
          element.clientHeight <=
          Math.ceil(parseFloat(getComputedStyle(element).lineHeight)),
      ),
    ).toBe(true);
    if (width === 1890) expect(board!.width).toBeGreaterThan(1700);
    await expect(page.getByRole("navigation")).toBeVisible({
      visible: width >= 1280,
    });

    if (width === 375 || width === 1440) {
      await page.screenshot({
        path: "test-results/overview-" + width + ".png",
        fullPage: true,
      });
    }
  }

  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page
    .getByRole("link", { exact: true, name: "Experiments" })
    .press("Enter");
  await expect(
    page.getByRole("heading", { name: "Experiments" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 375, height: 800 });
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  await menu.press("Enter");
  await page.getByRole("link", { name: "Compare" }).press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Compare" })).toBeVisible();
});

test("negative January xGD labels stay above the run numbers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 970 });
  await page.goto("/?checkpoint=january&metric=xgd");
  const chart = page.locator(".recharts-wrapper");
  const value = chart.getByText("-11.32", { exact: true });
  const tick = chart.getByText("5", { exact: true });
  await expect(value).toBeVisible();
  await expect(tick).toBeVisible();
  const labelBox = await value.boundingBox();
  const tickBox = await tick.boundingBox();
  expect(labelBox!.y + labelBox!.height).toBeLessThan(tickBox!.y);
});

test("research rows keep space around the highlight", async ({ page }) => {
  await page.setViewportSize({ width: 1890, height: 908 });
  await page.goto("/?project=brentford-fm27-hzu");
  await page.getByText("View data table").click();
  for (const name of [
    "Performance by run",
    "Recent runs",
    "Configuration results",
    "Experiments",
  ]) {
    if (name === "Experiments") await page.goto("/experiments");
    const row = page
      .getByRole("table", { name, exact: true })
      .locator("tbody tr")
      .first();
    await row.hover();
    const highlight = await row.evaluate((tr: HTMLTableRowElement) => ({
      left: getComputedStyle(tr.cells[0]).paddingLeft,
      right: getComputedStyle(tr.cells[tr.cells.length - 1]).paddingRight,
      colour: getComputedStyle(tr).backgroundColor,
    }));
    expect(highlight.left).toBe("12px");
    expect(highlight.right).toBe("12px");
    expect(highlight.colour).not.toBe("rgba(0, 0, 0, 0)");
    if (name === "Configuration results") {
      await page.screenshot({
        path: "test-results/wide-overview.png",
        fullPage: true,
      });
    } else {
      await page.mouse.move(0, 0);
      await row.getByRole("link").focus();
      await expect(row).toHaveCSS("background-color", highlight.colour);
    }
  }
});
