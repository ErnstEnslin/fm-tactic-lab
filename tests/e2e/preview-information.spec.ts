import { test, expect } from "@playwright/test";

test("preview information can be expanded and collapsed", async ({ page }) => {
  await page.goto("/");

  const button = page.getByRole("button", {
    name: /Preview information/i,
  });

  const message = page.getByText(
    "This layout preview shows a single simulation run.",
  );

  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(message).toBeHidden();

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(message).toBeVisible();

  await button.click();
  await expect(message).toBeHidden();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("information panels maintain independent state", async ({ page }) => {
  await page.goto("/");

  const previewButton = page.getByRole("button", {
    name: /Preview information/i,
  });
  const provenanceButton = page.getByRole("button", {
    name: /Data provenance/i,
  });

  const previewMessage = page.getByText(
    "This layout preview shows a single simulation run.",
  );
  const provenanceMessage = page.getByText(
    "Historical results come from the Brentford Google Sheets tracker.",
  );

  await expect(previewButton).toHaveAttribute("aria-expanded", "false");
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "false");
  await expect(previewMessage).toBeHidden();
  await expect(provenanceMessage).toBeHidden();

  await previewButton.click();
  await expect(previewButton).toHaveAttribute("aria-expanded", "true");
  await expect(previewMessage).toBeVisible();
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "false");
  await expect(provenanceMessage).toBeHidden();

  await provenanceButton.click();
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "true");
  await expect(provenanceMessage).toBeVisible();
  await expect(previewButton).toHaveAttribute("aria-expanded", "true");
  await expect(previewMessage).toBeVisible();

  await previewButton.click();
  await expect(previewButton).toHaveAttribute("aria-expanded", "false");
  await expect(previewMessage).toBeHidden();
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "true");
  await expect(provenanceMessage).toBeVisible();
});

test("information panels support keyboard interaction", async ({ page }) => {
  await page.goto("/");

  const previewButton = page.getByRole("button", {
    name: /Preview information/i,
  });
  const provenanceButton = page.getByRole("button", {
    name: /Data provenance/i,
  });

  const previewMessage = page.getByText(
    "This layout preview shows a single simulation run.",
  );
  const provenanceMessage = page.getByText(
    "Historical results come from the Brentford Google Sheets tracker.",
  );

  await previewButton.focus();
  await page.keyboard.press("Enter");
  await expect(previewButton).toHaveAttribute("aria-expanded", "true");
  await expect(previewMessage).toBeVisible();

  await provenanceButton.focus();
  await page.keyboard.press("Enter");
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "true");
  await expect(provenanceMessage).toBeVisible();

  await previewButton.focus();
  await expect(previewButton).toBeFocused();
  await page.keyboard.press("Space");
  await expect(previewButton).toHaveAttribute("aria-expanded", "false");
  await expect(previewMessage).toBeHidden();
  await expect(provenanceButton).toHaveAttribute("aria-expanded", "true");
  await expect(provenanceMessage).toBeVisible();
});

test("information button references an existing panel", async ({ page }) => {
  await page.goto("/");

  const button = page.getByRole("button", {
    name: /Preview information/i,
  });

  const panelId = await button.getAttribute("aria-controls");

  expect(panelId).toBeTruthy();

  const panel = page.locator(`[id="${panelId}"]`);
  // toBeHidden() also passes for a missing element. The ID must resolve exactly once.
  await expect(panel).toHaveCount(1);
  await expect(panel).toBeHidden();

  await button.click();
  await expect(panel).toBeVisible();
  await expect(panel).toContainText(
    "This layout preview shows a single simulation run.",
  );

  await button.click();
  await expect(panel).toHaveCount(1);
  await expect(panel).toBeHidden();
});
