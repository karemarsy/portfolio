import { expect, test, type Page } from "@playwright/test";

/** Scrolls to a fraction (0..1) of the build section's pinned scroll distance, repeating until Lenis lets it stick. */
async function scrollBuild(page: Page, fraction: number) {
  await expect
    .poll(() =>
      page.evaluate((f) => {
        const s = document.getElementById("build")!;
        const y = Math.round(s.offsetTop + (s.offsetHeight - window.innerHeight) * f);
        window.scrollTo(0, y);
        return Math.abs(window.scrollY - y) < 4;
      }, fraction),
      { timeout: 15000 },
    )
    .toBe(true);
}

const current = (page: Page) => page.locator('#build li:has(button[aria-current="step"])');

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
});

test("the section introduces the process", async ({ page }) => {
  const s = page.locator("#build");
  await expect(s.getByRole("heading", { level: 2 })).toHaveText("From an idea to a live app.");
  await expect(s.getByText("How I build · idea → live")).toBeAttached();
  await expect(s.locator("ol button")).toHaveCount(4);
});

test("steps advance with scroll", async ({ page }) => {
  await scrollBuild(page, 0.55);
  await expect(current(page)).toContainText("Secure and test it", { timeout: 8000 });
});

test("the pinned scroll is about four screens long, not nine", async ({ page, isMobile }) => {
  test.skip(isMobile, "measured on desktop");
  const [h, vh] = await page.evaluate(() => [document.getElementById("build")!.offsetHeight, window.innerHeight]);
  expect(h).toBeLessThanOrEqual(vh * 5.5);
});

test("run phase shows the live dashboard", async ({ page }) => {
  await scrollBuild(page, 1);
  await expect(page.locator("#pPhone")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("#pPhone")).toContainText("18,426");
});

test("keyboard reaches and drives the phases", async ({ page, isMobile }) => {
  test.skip(isMobile, "only the active phase is shown on a phone");
  await scrollBuild(page, 0);
  const target = page.locator("#build ol button", { hasText: "Secure and test it" });
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(target).toHaveAttribute("aria-current", "step", { timeout: 8000 });
});

test("reduced motion: no pin, phases still switch", async ({ page, isMobile }) => {
  test.skip(isMobile, "only the active phase is shown on a phone");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const h = await page.evaluate(() => [document.getElementById("build")!.offsetHeight, window.innerHeight]);
  expect(h[0]).toBeLessThan(h[1] * 3);
  await page.locator("#build ol button", { hasText: "Ship and improve" }).click();
  await expect(page.locator("#build .pp-ship")).toBeVisible();
  await expect(page.locator("#build .pp-test")).toBeHidden();
});

test("on a phone with reduced motion every phase can be read", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the phone layout shows one phase at a time");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const texts = page.locator("#build .phases .pd p");
  await expect(texts).toHaveCount(4);
  for (let i = 0; i < 4; i++) await expect(texts.nth(i)).toBeVisible();
});

test("on a phone the laptop sits in the room under the text, not over it and not with a gap below", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a phone layout: on a wide screen the text and laptop sit side by side");
  for (const size of [
    { width: 412, height: 839 },
    { width: 375, height: 568 },
  ]) {
    await page.setViewportSize(size);
    await page.reload();
    await page.waitForLoadState("load");
    for (const f of [0.1, 0.35, 0.6, 0.85]) {
      await scrollBuild(page, f);
      await page.waitForTimeout(1500); // let the scrubbed scene catch up
      const r = await page.evaluate(() => {
        const parts = [...document.querySelectorAll("#build .laptop, #build .laptop *")]
          .map((e) => e.getBoundingClientRect())
          .filter((b) => b.height > 0);
        const text = document.querySelector("#build .proc-side")!.getBoundingClientRect().bottom;
        const top = Math.min(...parts.map((b) => b.top));
        const bottom = Math.max(...parts.map((b) => b.bottom));
        return { above: top - text, below: window.innerHeight - bottom };
      });
      const at = `${size.width}x${size.height} at ${f}: ${Math.round(r.above)} above, ${Math.round(r.below)} below`;
      expect(r.above, `laptop under the text, ${at}`).toBeGreaterThanOrEqual(0);
      expect(Math.abs(r.below - r.above), `balanced, ${at}`).toBeLessThan(size.height * 0.08);
    }
  }
});

test("on a short phone like the iPhone SE the laptop is still big enough to read", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a phone layout");
  await page.setViewportSize({ width: 375, height: 568 });
  await page.reload();
  await page.waitForLoadState("load");
  for (const f of [0.1, 0.6]) {
    await scrollBuild(page, f);
    await page.waitForTimeout(1500); // let the scrubbed scene catch up
    const h = await page.evaluate(() => {
      const parts = [...document.querySelectorAll("#build .laptop, #build .laptop *")]
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.height > 0);
      return Math.max(...parts.map((b) => b.bottom)) - Math.min(...parts.map((b) => b.top));
    });
    expect(h, `laptop height at ${f}`).toBeGreaterThanOrEqual(150);
  }
});
