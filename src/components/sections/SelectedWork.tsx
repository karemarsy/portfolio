import { FeaturedWork } from "@/components/work/FeaturedWork";
import { WorkIndex } from "@/components/work/WorkIndex";
import { featuredProjects, indexProjects } from "@/lib/projects";

export const workIntro =
  "Four projects that show how I work, from the core banking platform I work on today to products I made on my own. Each one opens into the story: the problem, what I owned and what changed.";

export function SelectedWork() {
  const featured = featuredProjects();
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="depth eyebrow">
              <span aria-hidden="true" />
              Latest · 2026
            </p>
            <h2 className="display" id="work-title">
              Selected work
            </h2>
          </div>
          <p>{workIntro}</p>
        </div>
        <p className="toy-hint hover-only">Move over a project to look around it</p>
        <FeaturedWork projects={featured} />
        <WorkIndex entries={indexProjects()} start={featured.length + 1} />
      </div>
    </section>
  );
}
