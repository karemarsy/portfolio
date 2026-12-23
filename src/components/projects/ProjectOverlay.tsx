"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Tags } from "@/components/ui/Tags";
import { lockScroll } from "@/lib/motion/SmoothScroll";
import type { ProjectEntry } from "@/lib/projects";

type Props = {
  entry: ProjectEntry | null;
  onClose: () => void;
};

/** Modal panel with a project's details and screenshots, opened from a tile on the wall. */
export function ProjectOverlay({ entry, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (entry && !dialog.open) dialog.showModal();
    if (!entry && dialog.open) dialog.close();
  }, [entry]);

  // the page behind the panel stays where it was
  const isOpen = entry !== null;
  useEffect(() => (isOpen ? lockScroll() : undefined), [isOpen]);

  return (
    <dialog
      ref={ref}
      className="wall-dialog"
      aria-labelledby="wall-dialog-title"
      data-lenis-prevent
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => event.target === ref.current && ref.current.close()}
    >
      {/* Keyed so the screenshot selection starts fresh for each project. */}
      {entry && <Sheet key={entry.project.slug} entry={entry} onClose={() => ref.current?.close()} />}
    </dialog>
  );
}

function Sheet({ entry, onClose }: { entry: ProjectEntry; onClose: () => void }) {
  const { project, group } = entry;
  const shots = project.gallery?.length ? project.gallery : project.image ? [project.image] : [];
  const [current, setCurrent] = useState(0);
  const shot = shots[current];

  return (
    <div className="wall-sheet">
      <button type="button" className="wall-close" aria-label="Close" onClick={onClose}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>

      {shot && (
        <div className="wall-media">
          <div className="wall-shot">
            <Image
              src={shot.src}
              alt={current === 0 && project.image ? project.image.alt : shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(max-width: 860px) 92vw, 560px"
              loading="eager"
            />
          </div>
          {shots.length > 1 && (
            <ul className="wall-thumbs" aria-label={`${project.title} screens`}>
              {shots.map((s, i) => (
                <li key={s.src}>
                  <button
                    type="button"
                    className="wall-thumb"
                    aria-label={`Show screen ${i + 1} of ${shots.length}`}
                    aria-current={i === current ? "true" : undefined}
                    onClick={() => setCurrent(i)}
                  >
                    <Image src={s.src} alt="" width={s.width} height={s.height} sizes="96px" loading="eager" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="wall-copy">
        <p className="wall-eyebrow">
          <strong>{group.title}</strong> · {group.period}
        </p>
        <p className="wall-kind">
          {project.kind} · {project.badge}
        </p>
        <h2 id="wall-dialog-title" className="wall-title">
          {project.title}
        </h2>
        <p className="wall-desc">{project.description}</p>
        <Tags items={project.tags} />
        {project.link && (
          <div className="wall-actions">
            <a className="btn" href={project.link.href} target="_blank" rel="noreferrer">
              <span>Visit website</span>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M5 3h8v8M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
