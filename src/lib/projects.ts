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
