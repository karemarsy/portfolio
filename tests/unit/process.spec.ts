import { expect, test } from "@playwright/test";
import { dashboard, phases, steps } from "../../src/data/process";

test("the laptop has eight screens in order, each with its own key", () => {
  expect(phases.map((p) => p.key)).toEqual(["understand", "design", "data", "api", "security", "tests", "ship", "live"]);
});

test("the list groups the eight screens into four steps, two screens each", () => {
  expect(steps.map((s) => s.label)).toEqual([
    "Plan it with the people",
    "Build the foundation",
    "Secure and test it",
    "Ship and improve",
  ]);
  expect(steps.flatMap((s) => s.phases)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  for (const s of steps) expect(s.phases).toHaveLength(2);
});

test("the dashboard figures add up", () => {
  expect(dashboard.regions.reduce((sum, [, n]) => sum + n, 0)).toBe(17755);
  const { done, progress, late } = dashboard.status;
  expect(done + progress + late).toBe(100);
  expect(dashboard.kpis).toHaveLength(8);
  expect(dashboard.monthly).toHaveLength(9);
});
