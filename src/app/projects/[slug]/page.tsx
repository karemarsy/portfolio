import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/data/site";
import { featuredProjects, projectBySlug } from "@/lib/projects";

export function generateStaticParams() {
  return featuredProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = projectBySlug(slug);
  if (!project?.caseStudy) return {};
  return {
    title: `${project.title} — case study · ${site.name}`,
    description: project.card?.outcome ?? project.description,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export default async function CaseStudyPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = projectBySlug(slug);
  const study = project?.caseStudy;
  if (!project || !study) notFound();
  const shots = project.gallery ?? (project.image ? [project.image] : []);

  return (
    <main className="work case-study">
      <div className="wrap">
        <Link className="link-arrow back-link" href="/#work">
          <span aria-hidden="true">←</span> Back to selected work
        </Link>
        <header className="cs-head">
          <p className="eyebrow f-kind">{project.card?.eyebrow ?? project.kind}</p>
          <h1 className="display cs-title">{project.title}</h1>
          {project.card && <p className="f-outcome cs-lede">{project.card.outcome}</p>}
          <dl className="cs-facts">
            {study.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          {study.draft && (
            <p className="cs-draft" role="note">
              Draft: Arsene is still checking this story and its numbers.
            </p>
          )}
        </header>
        {project.image && (
          <figure className="cs-hero">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={project.image.width}
              height={project.image.height}
              sizes="(max-width: 1440px) 100vw, 1300px"
              priority
            />
          </figure>
        )}
        <div className="cs-body">
          <section aria-labelledby="cs-overview">
            <h2 id="cs-overview">Overview</h2>
            <p>{study.overview}</p>
            {study.confidential && (
              <p className="cs-note" role="note">
                {study.confidential}
              </p>
            )}
          </section>
          <section aria-labelledby="cs-problem">
            <h2 id="cs-problem">The problem</h2>
            <p>{study.problem}</p>
          </section>
          <section aria-labelledby="cs-owned">
            <h2 id="cs-owned">What I owned</h2>
            <ul>
              {study.owned.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="cs-how">
            <h2 id="cs-how">How it works</h2>
            <ol>
              {study.architecture.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="cs-stack">
            <h2 id="cs-stack">Stack and why</h2>
            <dl className="cs-stack">
              {study.stack.map((tool) => (
                <div key={tool.name}>
                  <dt>{tool.name}</dt>
                  <dd>{tool.why}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="cs-hard">
            <h2 id="cs-hard">The hard parts</h2>
            {study.challenges.map((c) => (
              <div className="cs-decision" key={c.title}>
                <h3>{c.title}</h3>
                <p>{c.detail}</p>
              </div>
            ))}
          </section>
          <section aria-labelledby="cs-decisions">
            <h2 id="cs-decisions">Key decisions</h2>
            {study.decisions.map((d) => (
              <div className="cs-decision" key={d.title}>
                <h3>{d.title}</h3>
                <p>{d.tradeoff}</p>
              </div>
            ))}
          </section>
          <section aria-labelledby="cs-outcome">
            <h2 id="cs-outcome">Outcome</h2>
            <ul>
              {study.results.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {project.link && (
              <a className="link-arrow" href={project.link.href} target="_blank" rel="noopener noreferrer">
                {project.link.label} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </section>
          <section aria-labelledby="cs-learned">
            <h2 id="cs-learned">What I learned</h2>
            <ul>
              {study.lessons.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
        </div>
        {shots.length > 1 && (
          <ul className="cs-gallery" aria-label={`${project.title} screens`}>
            {shots.map((shot) => (
              <li key={shot.src}>
                <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 860px) 100vw, 50vw" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
