import { expect, test } from "@playwright/test";
import { BUILD_OPTIONS, WHEN_OPTIONS, WHO_OPTIONS, briefMailto, buildBrief } from "../../src/lib/brief";

const EMAIL = "karemarsy@gmail.com";

test("nothing picked: no brief and nothing to send", () => {
  expect(buildBrief({ build: [] })).toEqual([]);
  expect(briefMailto({ build: [] }, EMAIL)).toBeNull();
});

test("a full pick writes every line and ends ready to talk", () => {
  expect(buildBrief({ build: ["Web platform", "Dashboard"], when: "Next quarter", who: "A company" })).toEqual([
    "> building: Web platform + Dashboard",
    "> timeline: Next quarter",
    "> from: A company",
    "> status: ready to talk ✓",
  ]);
});

test("a partial pick writes only what was picked", () => {
  expect(buildBrief({ build: [], when: "This month" })).toEqual(["> timeline: This month"]);
});

test("the mailto carries the subject and a greeting", () => {
  const href = briefMailto({ build: ["Web platform", "Dashboard"], when: "Next quarter", who: "A company" }, EMAIL)!;
  expect(href.startsWith(`mailto:${EMAIL}?subject=Project%3A%20Web%20platform%20%2B%20Dashboard`)).toBe(true);
  const body = decodeURIComponent(href.split("&body=")[1]);
  expect(body.startsWith("Hi Arsene,")).toBe(true);
  expect(body).toContain("Next quarter");
});

test("picks are encoded, so an ampersand cannot break the link", () => {
  const href = briefMailto({ build: ["R&D"] }, EMAIL)!;
  expect(href).toContain("R%26D");
  expect(href.split("&")).toHaveLength(2); // only the subject/body separator
});

test("the options are fixed", () => {
  expect(BUILD_OPTIONS).toEqual([
    "Web platform",
    "Dashboard",
    "API and integrations",
    "Fintech feature",
    "Rescue a project",
  ]);
  expect(WHEN_OPTIONS).toEqual(["This month", "Next quarter", "Just exploring"]);
  expect(WHO_OPTIONS).toEqual(["A startup", "A company", "A recruiter"]);
});
