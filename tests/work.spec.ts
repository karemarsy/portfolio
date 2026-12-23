import { expect, test } from "@playwright/test";

const FEATURED = ["adfinance", "personal-finance-assistant", "jukar", "rock-tech-lithium"];

test("four featured projects, each with its case study link", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#work article");
  await expect(cards).toHaveCount(4);
  for (const [i, slug] of FEATURED.entries()) {
    await expect(cards.nth(i).getByRole("link", { name: /Read the case study/ })).toHaveAttribute("href", `/projects/${slug}`);
  }
});

test("the Index lists the other eleven projects", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#work ol > li")).toHaveCount(11);
  await expect(page.locator("#work ol")).not.toContainText("ADFinance");
});

test("reduced motion: cards are fully shown, no reveal or tilt", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const shot = page.locator("#work .f-shot").first();
  await shot.scrollIntoViewIfNeeded();
  await expect(shot).toHaveCSS("clip-path", "none");
  await expect(page.locator("#work .f-card").first()).toHaveCSS("transform", "none");
});

test("the projects page opens a project from its Index row", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: /Glowell/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("index titles keep the row colour (the process panels' code colours stay inside the code view)", async ({ page }) => {
  await page.goto("/");
  const row = page.locator("#work .row").first();
  const [rowColor, titleColor] = await row.evaluate((r) => [
    getComputedStyle(r).color,
    getComputedStyle(r.querySelector(".t")!).color,
  ]);
  expect(titleColor).toBe(rowColor);
});

test("the Index count says 'more' on the home page and the plain total on the projects page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#work .index-title small")).toHaveText("11 more projects");
  await page.goto("/projects");
  await expect(page.locator("main .index-title small")).toHaveText("15 projects");
});

test("the projects page headings go down one level at a time", async ({ page }) => {
  await page.goto("/projects");
  const levels = await page.evaluate(() =>
    [...document.querySelectorAll("main h1, main h2, main h3, main h4")].map((h) => Number(h.tagName[1])),
  );
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `heading ${i + 1}`).toBeLessThanOrEqual(1);
});
