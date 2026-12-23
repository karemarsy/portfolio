import { expect, test } from "@playwright/test";
import { OCTAN_PROJECTS_SHOWN } from "../../src/data/career";
import { octanShown, roles } from "../../src/data/experience";
import { workGroups } from "../../src/data/projects";

test("the Octan count on the site matches the projects shown", () => {
  const octan = workGroups.find((g) => g.title.includes("Octan"))!;
  expect(octanShown).toBe(octan.projects.length);
  expect(OCTAN_PROJECTS_SHOWN).toBe(octan.projects.length);
  const bullet = roles.find((r) => r.id === "octan")!.bullets.join(" ");
  expect(bullet).toContain(`${octanShown} of them are in the project index`);
});

test("the experience list states no unsourced figures", () => {
  expect(JSON.stringify(roles)).not.toMatch(/\d+\s*[–-]\s*\d+\s*%|\d+%/);
});

test("the current role lists the responsibilities recruiters look for", () => {
  const adf = roles.find((r) => r.id === "adfinance")!.bullets.join(" ");
  for (const word of ["Keycloak", "role-based access", "architecture", "CI/CD", "AWS", "code"]) expect(adf).toContain(word);
});
