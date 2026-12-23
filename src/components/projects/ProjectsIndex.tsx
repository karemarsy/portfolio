"use client";

import { useEffect, useState } from "react";
import { ProjectOverlay } from "@/components/projects/ProjectOverlay";
import { WorkIndex } from "@/components/work/WorkIndex";
import type { ProjectEntry } from "@/lib/projects";

/** Every project as Index rows; non-featured rows open the project's panel. `#slug` opens it on load. */
export function ProjectsIndex({ entries }: { entries: ProjectEntry[] }) {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const slug = window.location.hash.slice(1);
    // Opening from a link on the home page (/projects#slug) is a one-off read of the URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (slug && entries.some((e) => e.project.slug === slug && !e.project.featured)) setOpen(slug);
  }, [entries]);

  return (
    <>
      <WorkIndex entries={entries} onOpen={setOpen} title="All projects" as="h2" more={false} />
      <ProjectOverlay entry={entries.find((e) => e.project.slug === open) ?? null} onClose={() => setOpen(null)} />
    </>
  );
}
