import { expect, test } from "@playwright/test";
import { yearAt } from "../../src/lib/career";
import { chapters, dockApps } from "../../src/data/career";

test("scroll time maps to calendar years, Octan getting the most scroll", () => {
  expect(yearAt(0)).toBe(2016.25);
  expect(yearAt(2.3)).toBe(2016.25);
  expect(yearAt(4.5)).toBe(2025.2);
  expect(yearAt(5.45)).toBeCloseTo(2025.775, 3);
  expect(yearAt(99)).toBe(2026.97);
});

test("the dock has sixteen tools, each used in a real chapter", () => {
  expect(dockApps).toHaveLength(16);
  const ids = chapters.map((c) => c.id);
  for (const app of dockApps) {
    expect(app.chapters.length, app.label).toBeGreaterThan(0);
    for (const ch of app.chapters) expect(ids).toContain(ch);
  }
});

test("chapters open in order, Octan first", () => {
  expect(chapters.map((c) => c.id)).toEqual(["octan", "freelance", "adfinance"]);
});
