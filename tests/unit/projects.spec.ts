import { expect, test } from "@playwright/test";
import { featuredProjects, indexProjects, projectBySlug } from "../../src/lib/projects";
import { workGroups } from "../../src/data/projects";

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

test("every case study tells the whole story", () => {
  for (const p of featuredProjects()) {
    const s = p.caseStudy!;
    const work = s.facts.find((f) => f.label === "Work")?.value;
    expect(work, p.slug).toMatch(/Professional|Personal project|client/);
    expect(s.overview, p.slug).toBeTruthy();
    expect(s.architecture.length, p.slug).toBeGreaterThanOrEqual(2);
    for (const t of s.stack) expect(t.why, `${p.slug} ${t.name}`).toBeTruthy();
    expect(s.challenges.length, p.slug).toBeGreaterThanOrEqual(2);
    expect(s.results.length, p.slug).toBeGreaterThanOrEqual(1);
    expect(s.lessons.length, p.slug).toBeGreaterThanOrEqual(2);
  }
});

test("the employer case study says what stays confidential", () => {
  expect(projectBySlug("adfinance")?.caseStudy?.confidential).toBeTruthy();
});

test("unknown slugs find nothing", () => {
  expect(projectBySlug("nope")).toBeUndefined();
  expect(projectBySlug("jukar")?.title).toBe("Jukar");
});

test("no case study is still marked as a draft", () => {
  for (const p of featuredProjects()) expect(p.caseStudy?.draft, p.slug).toBe(false);
});

test("no project states the unsourced 40–60% figure", () => {
  expect(JSON.stringify(workGroups)).not.toMatch(/40[–-]60/);
});

test("the ADFinance card shows the public adfinance.co home page, described as the company's site", () => {
  // the stack diagram was unreadable on a phone; the owner chose the public home page instead (2026-12-23)
  const image = projectBySlug("adfinance")?.image;
  expect(image?.src).toBe("/images/work/adfinance.png");
  expect(image?.alt).toMatch(/adfinance\.co/i);
});

test("no project links to a site that is gone or now belongs to someone else", () => {
  // folkdays.com no longer loads; starting-a-revolution.com now redirects to another business
  const gone = ["folkdays.com", "starting-a-revolution.com"];
  const links = workGroups.flatMap((g) => g.projects.map((p) => p.link?.href ?? ""));
  for (const host of gone) expect(links.filter((h) => h.includes(host)), host).toEqual([]);
});
