import { ProjectWall } from "@/components/projects/ProjectWall";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { workIntro } from "@/data/projects";
import { projectEntries } from "@/lib/projects";

export function SelectedWork() {
  return (
    <section className="section sheet bg-paper text-ink" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <SectionHeading id="work-title" title="Selected work" intro={workIntro} />
        <ProjectWall entries={projectEntries} variant="section" />
      </div>
    </section>
  );
}
