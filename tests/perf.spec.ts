import { expect, test } from "@playwright/test";

// The laptop scenes prerender every panel and window. Until a scene is near the screen the browser
// should skip laying them out, or the first paint of the hero waits on them.
test("offscreen scene panels are skipped until they near the screen", async ({ page }) => {
  await page.goto("/");
  for (const sel of ["#build .pp", "#career .win", "#pPhone"]) {
    await expect(page.locator(sel).first()).toHaveCSS("content-visibility", "auto");
  }
});

// While you scroll, the page should only move things (transform, opacity): nothing should make the
// browser lay the page out again from script every frame.
test("scrolling through a plain section rarely forces layout from script", async ({
  page,
  browser,
  isMobile,
}, info) => {
  test.skip(isMobile, "the scroll marker only runs on wide screens");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("load");
  const top = await page.evaluate(() => document.getElementById("about")!.offsetTop);
  await expect.poll(() => page.evaluate((y) => (scrollTo(0, y), Math.abs(scrollY - y) < 4), top)).toBe(true);
  await page.mouse.move(700, 450);
  // Play the one-off entrances of this stretch first; the check is about what repeats every frame.
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(600);
  await expect.poll(() => page.evaluate((y) => (scrollTo(0, y), Math.abs(scrollY - y) < 4), top)).toBe(true);
  await page.waitForTimeout(600);
  const path = info.outputPath("scroll-trace.json");
  await browser.startTracing(page, {
    path,
    categories: [
      "devtools.timeline",
      "disabled-by-default-devtools.timeline",
      "disabled-by-default-devtools.timeline.stack",
    ],
  });
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(400);
  const trace = JSON.parse((await browser.stopTracing()).toString()) as {
    traceEvents: {
      name: string;
      dur?: number;
      args?: { beginData?: { stackTrace?: { url: string; functionName: string }[] } };
    }[];
  };
  // Frames with no url are Playwright's own injected script.
  const forced = trace.traceEvents.filter(
    (e) => e.name === "Layout" && e.dur && e.args?.beginData?.stackTrace?.some((f) => f.url),
  );
  const frames = trace.traceEvents.filter((e) => e.name === "BeginCommitCompositorFrame").length;
  // A rare one-off (a tween starting, the smooth scroll writing) is fine; one or more every frame is not.
  expect(frames).toBeGreaterThan(30);
  expect(forced.length, `layouts forced from script over ${frames} frames`).toBeLessThan(frames / 5);
});

// Setting the page up should not make the browser lay it out again and again from script: each
// forced layout of this long page costs tens of milliseconds on a phone, and a task that forces
// dozens in a row (reading a style right after writing one, element after element) freezes it.
test("no task forces layout over and over while the home page sets up", async ({ page, browser }, info) => {
  await browser.startTracing(page, {
    path: info.outputPath("load-trace.json"),
    categories: [
      "devtools.timeline",
      "disabled-by-default-devtools.timeline",
      "disabled-by-default-devtools.timeline.stack",
    ],
  });
  await page.goto("/");
  await page.waitForLoadState("load");
  // the hero portrait, the fonts and the scenes further down finish setting up after load
  await page.waitForTimeout(3000);
  type Ev = { name: string; ts: number; dur?: number; tid: number; args?: { beginData?: { stackTrace?: { url: string }[] } } };
  const ev = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: Ev[] }).traceEvents;
  const forced = ev.filter((e) => e.name === "Layout" && e.dur && e.args?.beginData?.stackTrace?.some((f) => f.url));
  const perTask = ev
    .filter((t) => t.name === "RunTask" && t.dur)
    .map((t) => forced.filter((e) => e.tid === t.tid && e.ts >= t.ts && e.ts <= t.ts + t.dur!).length)
    .filter((n) => n > 0)
    .sort((x, y) => y - x);
  expect(perTask[0] ?? 0, `forced layouts per task, most first: ${perTask.slice(0, 8).join(", ")}`).toBeLessThan(20);
});
