import { expect, test } from "@playwright/test";

test("a featured project has its own case study page", async ({ page }) => {
  await page.goto("/projects/jukar");
  await expect(page.getByRole("heading", { level: 1, name: "Jukar" })).toBeVisible();
  for (const name of ["Overview", "The problem", "What I owned", "How it works", "Stack and why", "The hard parts", "Key decisions", "Outcome", "What I learned"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await expect(page.getByRole("term").filter({ hasText: "Work" })).toBeVisible();
  await expect(page).toHaveTitle("Jukar — case study · Arsene Karema");
});

test("a project without a case study has no page", async ({ page }) => {
  const res = await page.goto("/projects/glowell");
  expect(res?.status()).toBe(404);
});

test("the sitemap lists the case studies", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const slug of ["adfinance", "personal-finance-assistant", "jukar", "rock-tech-lithium"]) {
    expect(xml).toContain(`/projects/${slug}`);
  }
});

test("case studies carry no draft notice", async ({ page }) => {
  await page.goto("/projects/adfinance");
  await expect(page.getByRole("heading", { level: 1, name: "ADFinance" })).toBeVisible();
  await expect(page.locator(".cs-draft")).toHaveCount(0);
});

test("each case study has its own social preview image", async ({ page, request }) => {
  await page.goto("/projects/jukar");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toContain("/projects/jukar/opengraph-image");
  const res = await request.get(new URL(og!).pathname + new URL(og!).search);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test("an unknown page is branded and leads back home", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Back to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
});
