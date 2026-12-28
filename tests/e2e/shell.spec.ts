import { test, expect } from "@playwright/test";

test("layout and keyboard navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    // A vertical scrollbar can reduce the space available for page content.
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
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
