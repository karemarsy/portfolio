import { site } from "@/data/site";
import { ogCard, ogSize } from "@/lib/og-card";
import { featuredProjects, projectBySlug } from "@/lib/projects";

export const alt = "Case study by Arsene Karema";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return featuredProjects().map((project) => ({ slug: project.slug }));
}

/** The social preview for one case study: what it is, its name and its outcome. */
export default async function CaseStudyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  return ogCard({
    eyebrow: project?.card?.eyebrow ?? "Case study",
    title: project?.title ?? site.name,
    sub: project?.card?.outcome ?? project?.description ?? "",
    footer: `Case study · ${site.name}`,
  });
}
