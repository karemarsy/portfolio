import { StackStrata, type Era, type Layer } from "@/components/ui/StackStrata";
import { roles } from "@/data/experience";
import { stackIntro, toolGroups, type Tool } from "@/data/skills";
import { projectEntries } from "@/lib/projects";

/** Jobs that count as evidence (education is left out), oldest first so time runs left to right. */
const jobs = roles.filter((role) => role.id !== "auca").reverse();

/** Which job each group of projects on the wall belongs to. The Upwork sites were published while at Octan. */
const eraOfGroup: Record<string, string> = {
  "At ADFinance": "adfinance",
  "Independent work": "independent",
  "Client work at Octan Group": "octan",
  "Upwork portfolio": "octan",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Months covered by a range such as "Apr 2016 to Mar 2025". A current job ("May 2026 to now") counts as a year,
 * which keeps the page static and still gives it the narrowest column.
 */
function monthsOf(years: string) {
  const [from, to] = years.split(" to ");
  if (to === "now") return 12;
  const at = (text: string) => {
    const [month, year] = text.split(" ");
    return Number(year) * 12 + MONTHS.indexOf(month);
  };
  return Math.max(1, at(to) - at(from) + 1);
}

/** Whole-word, case-sensitive match, so "REST" does not match "rest" and "Java" would not match "JavaScript". */
function mentions(text: string, tool: Tool) {
  return (tool.match ?? [tool.name]).some((word) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^A-Za-z0-9])${escaped}($|[^A-Za-z0-9])`).test(text);
  });
}

/** Every tool as a layer: the jobs it was used in, and the projects that prove it. */
function buildStrata() {
  const eras: Era[] = jobs.map((job) => ({
    id: job.id,
    title: job.company,
    role: job.title.split(",")[0],
    years: job.years,
    // Longer jobs get wider columns, but not so wide that a recent year shrinks to a sliver.
    weight: Math.min(2.4, Math.max(1, Math.sqrt(monthsOf(job.years) / 12))),
  }));
  const layers: Layer[] = [];
  const extras: string[] = [];
  toolGroups.forEach((group, groupIndex) => {
    for (const tool of group.tools) {
      const projects = projectEntries
        .filter(({ project }) => project.tags.some((tag) => mentions(tag, tool)))
        .map(({ project, group: g }) => ({
          id: project.slug,
          title: project.title,
          meta: project.kind,
          era: eraOfGroup[g.title] ?? "octan",
        }));
      const jobIds = jobs.filter((job) => mentions([job.summary, ...job.bullets].join(" "), tool)).map((job) => job.id);
      if (projects.length + jobIds.length === 0) {
        extras.push(tool.name);
        continue;
      }
      const used = new Set([...jobIds, ...projects.map((p) => p.era)]);
      layers.push({
        name: tool.name,
        group: groupIndex,
        eras: eras.filter((era) => used.has(era.id)).map((era) => era.id),
        jobs: jobIds,
        projects,
      });
    }
  });
  return { eras, layers, extras, groups: toolGroups.map((g) => g.name) };
}

export function TechStack() {
  return (
    <section className="section bg-basalt text-on-dark" id="stack" aria-labelledby="stack-title">
      <div className="wrap">
        <StackStrata title="The whole stack" intro={stackIntro} {...buildStrata()} />
      </div>
    </section>
  );
}
