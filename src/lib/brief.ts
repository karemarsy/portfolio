/** The contact planner: a few picks become a short brief, and a ready-to-send email. */

export const BUILD_OPTIONS = [
  "Web platform",
  "Dashboard",
  "API and integrations",
  "Fintech feature",
  "Rescue a project",
];
export const WHEN_OPTIONS = ["This month", "Next quarter", "Just exploring"];
export const WHO_OPTIONS = ["A startup", "A company", "A recruiter"];

export type BriefSelection = { build: string[]; when?: string; who?: string };

const picked = (sel: BriefSelection) => sel.build.length > 0 || Boolean(sel.when) || Boolean(sel.who);

/** The brief, one line per answered question; the status line appears once all three are answered. */
export function buildBrief(sel: BriefSelection): string[] {
  const lines: string[] = [];
  if (sel.build.length) lines.push(`> building: ${sel.build.join(" + ")}`);
  if (sel.when) lines.push(`> timeline: ${sel.when}`);
  if (sel.who) lines.push(`> from: ${sel.who}`);
  if (lines.length === 3) lines.push("> status: ready to talk ✓");
  return lines;
}

/** A mailto link carrying the brief, or null when nothing is picked. Every value is encoded. */
export function briefMailto(sel: BriefSelection, email: string): string | null {
  if (!picked(sel)) return null;
  const subject = `Project: ${sel.build.join(" + ") || "let's talk"}`;
  const body = [
    "Hi Arsene,",
    "",
    `We're looking at: ${sel.build.join(", ") || "-"}`,
    `Timeline: ${sel.when || "-"}`,
    `We are: ${sel.who || "-"}`,
    "",
    "A bit more about it:",
    "",
  ].join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
