import { expect, test } from "@playwright/test";

test("smooth scroll is active", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
});

test("reduced motion disables smooth scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(500);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test.fixme("hash links still reach their section", async ({ page, isMobile }) => {
  test.skip(isMobile, "the nav links live in the mobile menu");
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Career" }).click();
  await expect(page.locator("#career")).toBeInViewport();
});
