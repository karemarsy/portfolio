import { expect, test } from "@playwright/test";

test("a featured project has its own case study page", async ({ page }) => {
  await page.goto("/projects/jukar");
  await expect(page.getByRole("heading", { level: 1, name: "Jukar" })).toBeVisible();
  for (const name of ["The problem", "What I owned", "Key decisions", "Outcome"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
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
