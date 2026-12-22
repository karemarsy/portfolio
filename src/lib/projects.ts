import { workGroups, type Project } from "@/data/projects";

/** A project with the group it belongs to, flattened from `workGroups`. */
export type ProjectEntry = {
  project: Project;
  group: { title: string; period: string };
  index: number;
};

export const projectEntries: ProjectEntry[] = workGroups
  .flatMap((group) => group.projects.map((project) => ({ project, group: { title: group.title, period: group.period } })))
  .map((entry, index) => ({ ...entry, index }));

/** The four featured projects, in their chosen order. */
export function featuredProjects(): Project[] {
  return projectEntries
    .map((entry) => entry.project)
    .filter((project) => project.featured)
    .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));
}

/** Every other project, in the order of `workGroups`, for the Index list. */
export function indexProjects(): ProjectEntry[] {
  return projectEntries.filter((entry) => !entry.project.featured);
}

export function projectBySlug(slug: string): Project | undefined {
  return projectEntries.find((entry) => entry.project.slug === slug)?.project;
}
