import type { Metadata } from "next";
import Link from "next/link";
import { ProjectsIndex } from "@/components/projects/ProjectsIndex";
import { site } from "@/data/site";
import { projectEntries } from "@/lib/projects";

export const metadata: Metadata = {
  title: `Projects — ${site.name}`,
  description: `Selected projects by ${site.name}: fintech, personal products and client work, from ten years of building software.`,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <main className="work projects-page">
      <div className="wrap">
        <Link className="link-arrow back-link" href="/#work">
          <span aria-hidden="true">←</span> Back to the home page
        </Link>
        <h1 className="display projects-title">Projects</h1>
        <ProjectsIndex entries={projectEntries} />
      </div>
    </main>
  );
}
