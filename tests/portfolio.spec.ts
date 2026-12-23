import { expect, test, type Page } from "@playwright/test";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) <= 860;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("renders every section with no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(err.message));
  await page.reload();
  for (const id of ["top", "work", "career", "about", "build", "contact"]) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Arsene Karema" })).toBeVisible();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test("glyph portrait draws onto the canvas", async ({ page }) => {
  const canvas = page.getByRole("img", { name: /Portrait of Arsene Karema/ });
  await expect(canvas).toBeVisible();
  // The portrait is built after the load event, once the main thread is idle.
  await page.waitForLoadState("load");
  await expect
    .poll(
      () =>
        canvas.evaluate((el) => {
          const c = el as HTMLCanvasElement;
          const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
          let painted = 0;
          for (let i = 3; i < d.length; i += 400) if (d[i] > 0) painted++;
          return painted;
        }),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(100);
});

test("no horizontal overflow", async ({ page }) => {
  for (const width of [320, 375, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test("navigation links scroll to their sections", async ({ page }) => {
  test.skip(isMobile(page), "desktop navigation only");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "About" }).click();
  await expect.poll(() => page.locator("#about").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(5);
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "true");
});

test("mobile menu opens, traps focus, closes with Escape and on link choice", async ({ page }) => {
  test.skip(!isMobile(page), "mobile menu only");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "About" }).click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  // Smooth scrolling covers most of the page; allow for slow, busy machines.
  await expect
    .poll(() => page.locator("#about").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 10_000 })
    .toBeLessThan(5);
});

test("reduced motion shows the About statement fully", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const words = page.locator("#about .statement .w");
  await expect(page.locator("#about .statement .w.on")).toHaveCount(await words.count());
});

test("decorative layers stay out of the accessibility tree and still under reduced motion", async ({ page }) => {
  for (const sel of ["#lift", ".hero-cmd", "#build .proc-stage", "#contact canvas"]) {
    await expect(page.locator(sel)).toHaveAttribute("aria-hidden", "true");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  for (const sel of ["#lift", ".hero-cmd", "#build .proc-stage"]) {
    await expect(page.locator(sel)).toHaveAttribute("aria-hidden", "true");
  }
  const card = page.locator("#work .f-card").first();
  await expect(card).toHaveCSS("opacity", "1");
  await expect(card).toHaveCSS("transform", "none");
});
test("cursor ring follows the mouse and turns into a scroll indicator", async ({ page, isMobile }) => {
  const cursor = page.locator(".cursor");
  if (isMobile) {
    await expect(cursor).toBeHidden();
    return;
  }
  // Inputs sent before hydration are missed, so repeat each one until the page has seen it.
  let nudge = 400;
  await expect(async () => {
    await page.mouse.move(nudge, 400);
    nudge += 1;
    await expect(cursor).toHaveClass(/is-on/, { timeout: 500 });
  }).toPass();
  await expect(async () => {
    await page.mouse.wheel(0, 600);
    await expect(cursor).toHaveAttribute("data-state", "scroll", { timeout: 500 });
  }).toPass();
  await expect(cursor).toHaveAttribute("data-dir", "down");
  // Let the smooth scroll finish its downward glide, or a short wheel up only shortens the glide.
  await expect.poll(async () => {
    const a = await page.evaluate(() => scrollY);
    await page.waitForTimeout(150);
    return (await page.evaluate(() => scrollY)) - a;
  }).toBe(0);
  await page.mouse.wheel(0, -300);
  await expect(cursor).toHaveAttribute("data-dir", "up");
  // Back to its resting form once scrolling stops.
  await expect(cursor).not.toHaveAttribute("data-state", "scroll", { timeout: 3000 });
  // It steps aside over things that have their own pointer effect (cards, the Index, the process stage).
  const card = page.locator("#work .f-media").first();
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(cursor).not.toHaveClass(/is-on/);
  await page.mouse.move(box.x + box.width / 2, Math.max(5, box.y - 60));
  await expect(cursor).toHaveClass(/is-on/);
});

test("every page is served with the basic browser protection headers", async ({ request }) => {
  for (const path of ["/", "/projects", "/projects/adfinance", "/does-not-exist"]) {
    const h = (await request.get(path)).headers();
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    // nobody may show the site inside a frame on their own page (clickjacking)
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["content-security-policy"], path).toBe("frame-ancestors 'none'");
    expect(h["permissions-policy"], path).toContain("camera=()");
  }
});
