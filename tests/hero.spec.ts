import { expect, test } from "@playwright/test";

test("scrolling out types the command into the prompt", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  // Scroll until the hero's bottom edge has passed the scroll-out end (bottom at 55% of the viewport).
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>(".hero")!;
    window.scrollTo(0, hero.offsetHeight);
  });
  await expect(page.locator("#heroCmd")).toContainText("open ./selected-work", { timeout: 8000 });
  await expect(page.locator("#heroCmd")).toHaveClass(/done/);
});

test("reduced motion: no prompt, the portrait still draws", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#heroCmd")).toHaveCSS("opacity", "0");
  const canvas = page.getByRole("img", { name: /Portrait of Arsene Karema/ });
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
