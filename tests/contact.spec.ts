import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
});

test("contact: mailto link, copy email and Kigali time", async ({ page, context, browserName }) => {
  await expect(page.locator("a.email-link")).toHaveAttribute("href", "mailto:karemarsy@gmail.com");
  await expect(page.locator("#contact time")).toHaveText(/^\d{2}:\d{2}$/);
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: /Copy email/ }).click();
    await expect(page.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("karemarsy@gmail.com");
  }
});

test("the planner writes a brief and a ready email", async ({ page }) => {
  const form = page.locator("#contact form");
  for (const name of ["Web platform", "Dashboard", "Next quarter", "A company"]) {
    const b = form.getByRole("button", { name, exact: true });
    await b.click();
    await expect(b).toHaveAttribute("aria-pressed", "true");
  }
  await expect(page.locator("#ctOut")).toContainText("> status: ready to talk ✓");
  await expect(page.locator("#ctOut")).toContainText("> building: Web platform + Dashboard");
  await expect(page.locator("#ctSend")).toHaveAttribute("href", /^mailto:/);
  await expect(page.locator("#ctSend")).not.toHaveAttribute("aria-disabled", "true");
});

test("single-pick questions keep one answer", async ({ page }) => {
  const form = page.locator("#contact form");
  await form.getByRole("button", { name: "This month" }).click();
  await form.getByRole("button", { name: "Just exploring" }).click();
  await expect(form.getByRole("button", { name: "This month" })).toHaveAttribute("aria-pressed", "false");
  await expect(form.getByRole("button", { name: "Just exploring" })).toHaveAttribute("aria-pressed", "true");
});

test("with nothing picked there is nothing to send", async ({ page }) => {
  const send = page.locator("#ctSend");
  await expect(send).toHaveAttribute("aria-disabled", "true");
  await expect(send).not.toHaveAttribute("href", /.*/);
});

test("the headline is drawn in code characters the size of the real heading", async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#contact-title").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  const canvas = page.locator("#contact canvas");
  await expect
    .poll(
      () =>
        canvas.evaluate((c: HTMLCanvasElement) => {
          const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
          let n = 0;
          for (let i = 3; i < d.length; i += 16) if (d[i] > 0) n++;
          return n;
        }),
      { timeout: 8000 },
    )
    .toBeGreaterThan(300);
  const [cw, hw] = await page.evaluate(() => [
    document.querySelector<HTMLCanvasElement>("#contact canvas")!.getBoundingClientRect().width,
    document.getElementById("contact-title")!.getBoundingClientRect().width,
  ]);
  expect(Math.abs(cw - hw)).toBeLessThan(1);
});

test("reduced motion: a plain heading, no canvas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("#contact canvas")).toHaveCount(0);
  const color = await page.locator("#contact-title").evaluate((h) => getComputedStyle(h).color);
  expect(color).not.toBe("rgba(0, 0, 0, 0)");
});

test("footer credits the stack and links back to the top", async ({ page }) => {
  const foot = page.locator("#contact footer");
  await expect(foot).toContainText("© 2026 Arsene Karema");
  await expect(foot).toContainText("Built with Next.js, GSAP and Lenis");
  await expect(foot.getByRole("link", { name: /Back to top/ })).toHaveAttribute("href", "#top");
});
