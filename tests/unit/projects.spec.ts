import { expect, test } from "@playwright/test";
import { featuredProjects, indexProjects, projectBySlug } from "../../src/lib/projects";

const FEATURED = ["adfinance", "personal-finance-assistant", "jukar", "rock-tech-lithium"];

test("featured projects come in the chosen order", () => {
  expect(featuredProjects().map((p) => p.slug)).toEqual(FEATURED);
});

test("the Index holds the other eleven", () => {
  const index = indexProjects();
  expect(index).toHaveLength(11);
  for (const entry of index) expect(FEATURED).not.toContain(entry.project.slug);
});

test("every featured project has a card and a case study", () => {
  for (const p of featuredProjects()) {
    expect(p.card?.role, p.slug).toBeTruthy();
    expect(p.card?.outcome, p.slug).toBeTruthy();
    expect(p.caseStudy, p.slug).toBeDefined();
    expect(p.caseStudy!.decisions.length, p.slug).toBeGreaterThanOrEqual(2);
    expect(p.caseStudy!.decisions.length, p.slug).toBeLessThanOrEqual(3);
  }
});

test("unknown slugs find nothing", () => {
  expect(projectBySlug("nope")).toBeUndefined();
  expect(projectBySlug("jukar")?.title).toBe("Jukar");
});
