import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
});

test("the experience list shows every role, with the current one open", async ({ page }) => {
  const s = page.locator("#experience");
  await expect(s.getByRole("heading", { level: 2, name: "Experience" })).toBeAttached();
  for (const co of ["ADFinance Rwanda", "Independent", "Octan Group", "AUCA"]) await expect(s.getByText(co, { exact: true })).toBeAttached();
  await s.scrollIntoViewIfNeeded();
  await expect(s.getByText(/role-based access control in Keycloak/)).toBeVisible();
  await expect(s.getByText(/in the project index/)).toBeHidden();
});

test("a closed role opens from the keyboard", async ({ page }) => {
  const octan = page.locator("#experience summary", { hasText: "Octan Group" });
  await octan.scrollIntoViewIfNeeded();
  await octan.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#experience").getByText(/in the project index/)).toBeVisible();
});

test("the career window counts the Octan projects the site shows", async ({ page }) => {
  await expect(page.locator("#career .cnt").first()).toBeAttached();
  await expect(page.locator("#career")).toContainText("11 of them in the project index");
});

test("the Octan counter never reads below the projects the index shows", async ({ page, isMobile }) => {
  test.skip(isMobile, "the same scene; measured once");
  await page.evaluate(() => {
    const e = document.getElementById("career")!;
    window.scrollTo(0, e.offsetTop + (e.offsetHeight - innerHeight) * 0.3);
  });
  const cnt = page.locator("#career .cnt").first();
  await expect.poll(async () => parseInt((await cnt.textContent()) ?? "0", 10), { timeout: 8000 }).toBeGreaterThanOrEqual(11);
});
