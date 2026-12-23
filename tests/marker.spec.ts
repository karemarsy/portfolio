import { expect, test, type Page } from "@playwright/test";

/** Scrolls to a fraction (0..1) of a pinned section's scroll distance, repeating until Lenis lets it stick. */
async function scrollTo(page: Page, id: string, fraction: number) {
  await expect
    .poll(() =>
      page.evaluate(
        ([id, f]) => {
          const s = document.getElementById(id as string)!;
          const y = Math.round(s.offsetTop + (s.offsetHeight - window.innerHeight) * (f as number));
          window.scrollTo(0, y);
          return Math.abs(window.scrollY - y) < 4;
        },
        [id, fraction] as const,
      ),
    )
    .toBe(true);
}

test.describe("scroll marker", () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, "the marker is for wide screens only");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("load");
  });

  test("names the moment the career scene is in", async ({ page }) => {
    await scrollTo(page, "career", 1);
    await expect(page.locator("#lift")).toHaveClass(/\bon\b/);
    await expect(page.locator("#liftRead")).toContainText("All of it", { timeout: 8000 });
  });

  test("shows which way you are scrolling", async ({ page }) => {
    await scrollTo(page, "career", 1);
    await expect(page.locator("#liftRead")).toContainText("▼");
    await page.mouse.wheel(0, -900);
    await expect(page.locator("#liftRead")).toContainText("▲");
  });

  test("is hidden on narrower screens", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await scrollTo(page, "career", 0.5);
    await expect(page.locator("#lift")).toBeHidden();
  });
});

test("deep link lands in the right state", async ({ page, isMobile }) => {
  await page.goto("/#contact");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  const h2 = page.locator("#contact h2");
  await expect(h2).toBeInViewport();
  const inside = await h2.evaluate((h) => {
    const r = h.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return Boolean(hit && hit.closest("#contact"));
  });
  expect(inside).toBe(true);
  if (!isMobile) await expect(page.locator("#liftRead")).toContainText("Contact");

  await scrollTo(page, "build", 0.33);
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForLoadState("load");
  await expect(page.locator('#build button[aria-current="step"]')).toHaveText(/Build the foundation/, { timeout: 8000 });
});
