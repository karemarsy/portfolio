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

test("hash links still reach their section", async ({ page, isMobile }) => {
  test.skip(isMobile, "the nav links live in the mobile menu");
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Career" }).click();
  await expect(page.locator("#career")).toBeInViewport();
});

test("a long jump lands at once: nothing re-enables native smooth scrolling", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const y = document.getElementById("build")!.offsetTop;
    window.scrollTo(0, y);
    return { y, after: window.scrollY, sb: getComputedStyle(document.documentElement).scrollBehavior };
  });
  expect(r.sb).toBe("auto");
  expect(Math.abs(r.after - r.y)).toBeLessThan(4);
});


test("a scene set up while already scrolled into it shows the right moment", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  const at = (id: string, f: number) =>
    page.evaluate(
      ([id, f]) => {
        const s = document.getElementById(id as string)!;
        return Math.round(s.offsetTop + (s.offsetHeight - window.innerHeight) * (f as number));
      },
      [id, f],
    );
  // the browser restores this position on reload, before the scenes are set up
  for (const [id, f, check] of [
    // 0.58 sits mid-screen (t ≈ 6.2 of 5.6–6.8, the security screen of step 3), so a phone restoring the scroll a little off still lands in it
    ["build", 0.58, () => expect(page.locator('#build li:has(button[aria-current="step"])')).toContainText("Secure and test it")],
    ["career", 1, () => expect(page.locator("#allcard")).toBeVisible()],
  ] as const) {
    const y = await at(id, f);
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(300);
    await page.reload();
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y), `${id} scroll restored`).toBeLessThan(250);
    await check();
  }
});

test("the Index preview hides when the page scrolls away under a still pointer", async ({ page, isMobile }) => {
  test.skip(isMobile, "the preview needs a mouse");
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1200);
  const row = page.locator("#index .row").first();
  await row.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await row.hover();
  const opacity = () => page.locator("#index .preview").evaluate((e) => Number(getComputedStyle(e).opacity));
  await expect.poll(opacity).toBeGreaterThan(0.5);
  // a wheel or trackpad scroll moves the page without moving the pointer, so no pointerleave fires;
  // steady mid-speed steps are the pattern that left it stuck (the browser's late pointerenter wins)
  for (let i = 0; i < 40; i++) {
    await page.mouse.wheel(0, 150);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(1500);
  const indexBottom = await page.evaluate(() => document.getElementById("index")!.getBoundingClientRect().bottom);
  expect(indexBottom).toBeLessThan(0);
  expect(await opacity()).toBeLessThan(0.05);
});

test("a long jump to Contact fades out, moves behind the cover and fades back in", async ({ page, isMobile }) => {
  test.skip(isMobile, "the hero button is the same on phones; measured once");
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const w = window as unknown as { seen: number[] };
    w.seen = [];
    const rec = () => {
      const c = document.querySelector(".jump-curtain");
      w.seen.push(window.scrollY);
      (w as unknown as { cover: number[] }).cover ??= [];
      (w as unknown as { cover: number[] }).cover.push(c ? Number(getComputedStyle(c).opacity) : 0);
      requestAnimationFrame(rec);
    };
    rec();
  });
  await page.locator(".hero-actions a", { hasText: "Start a conversation" }).click();
  await expect(page.locator("#contact h2")).toBeInViewport({ timeout: 4000 });
  const passed = await page.evaluate(() => {
    const c = document.getElementById("career")!;
    const lo = c.offsetTop + innerHeight;
    const hi = c.offsetTop + c.offsetHeight - 2 * innerHeight;
    return (window as unknown as { seen: number[] }).seen.filter((y) => y > lo && y < hi).length;
  });
  expect(passed).toBe(0);
  // the frame where the page moved was covered, and the cover is gone at the end
  const moved = await page.evaluate(() => {
    const w = window as unknown as { seen: number[]; cover: number[] };
    const i = w.seen.findIndex((y) => y > 0);
    return { at: w.cover[i], end: w.cover[w.cover.length - 1] };
  });
  expect(moved.at).toBeGreaterThan(0.95);
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector(".jump-curtain")!).opacity))).toBe(0);
  await expect(page).toHaveURL(/#contact$/);
});

const wheelAt = async (page: import("@playwright/test").Page, x: number, y: number, times = 6) => {
  await page.mouse.move(x, y);
  for (let i = 0; i < times; i++) {
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(900);
};

test("the page behind an open project panel stays put, and scrolls again once it closes", async ({ page, isMobile }) => {
  test.skip(isMobile, "a wheel needs a mouse");
  await page.goto("/projects");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1200);
  const row = page.locator("#index button").first();
  await row.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await row.click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  const sheet = (await page.locator(".wall-sheet").boundingBox())!;
  const before = await page.evaluate(() => window.scrollY);
  await wheelAt(page, sheet.x + sheet.width / 2, sheet.y + sheet.height / 2);
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await wheelAt(page, 700, 450);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 100);
});

test("the page behind the open menu stays put, and scrolls again once it closes", async ({ page, isMobile }) => {
  test.skip(isMobile, "a wheel needs a mouse: a narrow desktop window shows the menu");
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#mobile-menu")).toHaveClass(/is-open/);
  const before = await page.evaluate(() => window.scrollY);
  await wheelAt(page, 400, 500);
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await wheelAt(page, 400, 500);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 100);
});
