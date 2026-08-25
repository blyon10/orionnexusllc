import { test, expect } from "@playwright/test";

test("homepage renders brand and primary navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Designed to Be Worn");
  await expect(page.getByRole("link", { name: "Shop collection" })).toBeVisible();
});

test("t-shirts category is reachable", async ({ page }) => {
  await page.goto("/t-shirts");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("T-Shirts");
});

test("admin is not publicly accessible", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/account\/login/);
});
