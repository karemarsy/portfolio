import { expect, test } from "@playwright/test";
import { dashboard, phases } from "../../src/data/process";

test("the process has eight phases in order, each with its own key", () => {
  expect(phases.map((p) => p.label)).toEqual([
    "Understand the people",
    "Design the experience",
    "Model the data",
    "Build the API",
    "Secure it",
    "Test it",
    "Ship it",
    "Run and improve",
  ]);
  expect(new Set(phases.map((p) => p.key)).size).toBe(8);
});

test("the dashboard figures add up", () => {
  expect(dashboard.regions.reduce((sum, [, n]) => sum + n, 0)).toBe(17755);
  const { done, progress, late } = dashboard.status;
  expect(done + progress + late).toBe(100);
  expect(dashboard.kpis).toHaveLength(8);
  expect(dashboard.monthly).toHaveLength(9);
});
