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
