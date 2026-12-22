import type { Metadata } from "next";
import { ProjectWall } from "@/components/projects/ProjectWall";
import { site } from "@/data/site";
import { projectEntries } from "@/lib/projects";

export const metadata: Metadata = {
  title: `Projects — ${site.name}`,
  description: `Selected projects by ${site.name}: fintech, personal products and client work, from ten years of building software.`,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return <ProjectWall entries={projectEntries} />;
}
