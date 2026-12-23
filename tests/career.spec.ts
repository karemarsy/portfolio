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

test("on a phone each chapter window fits between the menu bar and the time bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForLoadState("load");
  for (const f of [0.3, 0.45, 0.6, 0.75]) {
    await scrollCareer(page, f);
    await page.waitForTimeout(1500); // let the scrubbed scene catch up
    const r = await page.evaluate(() => {
      const box = (el: Element | null) => el!.getBoundingClientRect();
      const front = [...document.querySelectorAll("#career .win")].filter(
        (w) => getComputedStyle(w).visibility === "visible" && +getComputedStyle(w).opacity > 0.9 && !w.classList.contains("back"),
      );
      const top = box(document.querySelector("#career .menubar")).bottom;
      const bottom = box(document.querySelector("#career .tline")).top;
      return front.map((w) => ({ id: w.getAttribute("data-id") ?? w.className, top: box(w).top - top, bottom: bottom - box(w).bottom }));
    });
    for (const w of r) {
      expect(w.top, `${w.id} top at ${f}`).toBeGreaterThanOrEqual(-1);
      expect(w.bottom, `${w.id} bottom at ${f}`).toBeGreaterThanOrEqual(-1);
    }
  }
});

test("on a phone the open laptop sits in the middle of the screen, not at the top", async ({ page, isMobile }) => {
  test.skip(!isMobile, "a phone layout: on a wide screen the laptop fills the height");
  for (const f of [0.3, 0.6]) {
    await scrollCareer(page, f);
    await page.waitForTimeout(1500); // let the scrubbed scene catch up
    const r = await page.evaluate(() => {
      const box = document.querySelector("#career .lap-zoom")!.getBoundingClientRect();
      return { above: box.top, below: window.innerHeight - box.bottom, vh: window.innerHeight };
    });
    expect(Math.abs(r.below - r.above), `space above ${r.above}, below ${r.below} at ${f}`).toBeLessThan(r.vh * 0.1);
  }
});

test("dock apps show a focus ring when reached by keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard pass on desktop");
  const first = page.locator("#career .dapp").first();
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    if (await first.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(first).toBeFocused();
  const ring = await first.evaluate((el) => {
    const cs = getComputedStyle(el);
    return cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
  });
  expect(ring).toBe(true);
});

test("a dock app reached by keyboard is not hidden behind the boot screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard pass on desktop");
  const first = page.locator("#career .dapp").first();
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    if (await first.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(first).toBeFocused();
  // The laptop has opened and booted, so the dock is on a lit screen (a 3D hit test alone would
  // still find the button on the closed lid).
  await expect(page.locator("#career .boot")).toHaveCSS("visibility", "hidden", { timeout: 8000 });
});

test("on a phone the dock is look-only: it lights up with the scroll but takes no taps or focus", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "phones only; a mouse can aim at the dock");
  await page.goto("/");
  await page.waitForLoadState("load");
  const dock = page.locator("#career .dock");
  await expect
    .poll(() => dock.evaluate((el) => (el as HTMLElement).inert))
    .toBe(true);
  // nothing in the dock can take focus, so a screen reader or keyboard skips it
  expect(
    await page
      .locator("#career .dapp")
      .first()
      .evaluate((el) => {
        (el as HTMLElement).focus();
        return el === document.activeElement;
      }),
  ).toBe(false);
  // it still lights the tools of the chapter on screen as the page scrolls
  const st = await page.evaluate(() => {
    const s = document.getElementById("career")!;
    return [s.getBoundingClientRect().top + window.scrollY, s.offsetHeight];
  });
  await page.evaluate((y) => window.scrollTo(0, y), st[0] + st[1] * 0.6);
  await expect
    .poll(() => page.locator("#career .dapp.on").count(), { timeout: 8000 })
    .toBeGreaterThan(0);
});
