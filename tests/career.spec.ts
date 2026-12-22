import { expect, test, type Page } from "@playwright/test";

/** Scrolls to a fraction (0..1) of the career section's pinned scroll distance. */
async function scrollCareer(page: Page, fraction: number) {
  // Lenis can still be settling right after load and swallow the first jump, so repeat until it sticks.
  await expect
    .poll(() =>
      page.evaluate((f) => {
        const s = document.getElementById("career")!;
        const y = Math.round(s.offsetTop + (s.offsetHeight - window.innerHeight) * f);
        window.scrollTo(0, y);
        return Math.abs(window.scrollY - y) < 4;
      }, fraction),
    )
    .toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
});

test("the career scene reaches All of it", async ({ page }) => {
  await scrollCareer(page, 1);
  await expect(page.locator("#allcard")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#career .win")).toHaveCount(3);
});

test("a dock app outlines the windows that used it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the dock is too small to aim at on a phone; tap is covered by focus");
  await scrollCareer(page, 1);
  await expect(page.locator("#allcard")).toBeVisible({ timeout: 8000 });
  await page.getByRole("button", { name: "Vue.js" }).focus();
  await expect(page.locator('#career .win[data-chapter="octan"]')).toHaveClass(/uses/);
  await expect(page.locator('#career .win[data-chapter="adfinance"]')).toHaveClass(/dim/);
});

test("in All of it a window opens with Enter and closes with Escape", async ({ page }) => {
  await scrollCareer(page, 1);
  await expect(page.locator("#allcard")).toBeVisible({ timeout: 8000 });
  const octan = page.locator('#career .win[data-chapter="octan"]');
  await octan.focus();
  await page.keyboard.press("Enter");
  await expect(octan).toHaveClass(/zoomed/);
  await page.keyboard.press("Escape");
  await expect(octan).not.toHaveClass(/zoomed/);
});

test("reduced motion shows the end state without pinning", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const h = await page.evaluate(() => [document.getElementById("career")!.offsetHeight, window.innerHeight]);
  expect(h[0]).toBeLessThan(h[1] * 3);
  await page.locator("#career").scrollIntoViewIfNeeded();
  await expect(page.locator("#allcard")).toBeVisible();
});

test("resizing mid-scene keeps the laptop inside the viewport", async ({ page }) => {
  await scrollCareer(page, 0.5);
  for (const size of [
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await scrollCareer(page, 0.5);
    await page.waitForTimeout(1500);
    const box = await page.locator("#career .lap-zoom").boundingBox();
    expect(box, `laptop at ${size.width}`).not.toBeNull();
    expect(box!.x, `left edge at ${size.width}`).toBeGreaterThanOrEqual(-1);
    expect(box!.x + box!.width, `right edge at ${size.width}`).toBeLessThanOrEqual(size.width + 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `overflow at ${size.width}`).toBeLessThanOrEqual(0);
  }
});
