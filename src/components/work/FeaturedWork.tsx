"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { CardChip, Project } from "@/data/projects";
import { prefersReducedMotion } from "@/lib/motion/reduced";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Largest hover tilt, in degrees (Y, X). */
const TILT_Y = 12;
const TILT_X = 9;

function Chip({ chip, className }: { chip: CardChip; className: string }) {
  return (
    <span className={`chip ${className}`} aria-hidden="true">
      {chip.label && `${chip.label} `}
      <b>{chip.strong}</b>
      {chip.after && ` ${chip.after}`}
    </span>
  );
}

/**
 * The four featured projects, one per scroll beat. Each screenshot is revealed from the bottom up
 * as it scrolls in, then tilts toward the pointer so you can "look around" it. Plain DOM: sharp text.
 */
export function FeaturedWork({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      gsap.utils.toArray<HTMLElement>(".f-media", root.current).forEach((media) => {
        const card = media.querySelector<HTMLElement>(".f-card")!;
        const chips = media.querySelectorAll<HTMLElement>(".chip");
        gsap.set(chips, { y: 14 });
        const showChips = () => gsap.to(chips, { opacity: 1, y: 0, stagger: 0.12, duration: 0.6, ease: "back.out(2)" });
        gsap.fromTo(
          media,
          { "--r": 0 },
          {
            "--r": 1,
            ease: "none",
            scrollTrigger: { trigger: media, start: "top 92%", end: "top 38%", scrub: 0.6, onLeave: showChips },
          },
        );
        if (touch) {
          ScrollTrigger.create({ trigger: media, start: "top 40%", once: true, onEnter: showChips });
          return;
        }
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.7, ease: "power3" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.7, ease: "power3" });
        const px = gsap.quickTo(media, "--px", { duration: 0.7, ease: "power3", unit: "px" });
        const py = gsap.quickTo(media, "--py", { duration: 0.7, ease: "power3", unit: "px" });
        media.addEventListener("pointermove", (e) => {
          const r = media.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          ry(x * TILT_Y);
          rx(-y * TILT_X);
          px(-x * 14);
          py(-y * 10);
          media.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
          media.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
          media.classList.add("lit");
        });
        media.addEventListener("pointerleave", () => {
          rx(0);
          ry(0);
          px(0);
          py(0);
          media.classList.remove("lit");
        });
      });
    },
    { scope: root },
  );

  return (
    <div className="features" ref={root}>
      {projects.map((project, i) => {
        const card = project.card!;
        return (
          <article className="feature" key={project.slug} aria-labelledby={`feature-${project.slug}`}>
            <div className="f-media" data-cursor-off>
              <div className="f-card">
                <div className="f-shot">
                  {project.image && (
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      width={project.image.width}
                      height={project.image.height}
                      sizes="(max-width: 900px) 100vw, 58vw"
                    />
                  )}
                </div>
                <Chip chip={card.chips[0]} className="c1" />
                <Chip chip={card.chips[1]} className="c2" />
                <i className="f-glare" aria-hidden="true" />
              </div>
            </div>
            <div className="f-text">
              <div className="f-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </div>
              <p className="eyebrow f-kind">{card.eyebrow}</p>
              <h3 className="f-title" id={`feature-${project.slug}`}>
                {project.title}
              </h3>
              <p className="f-outcome">{card.outcome}</p>
              <p className="f-desc">{card.summary}</p>
              <ul className="tags" aria-label="Stack">
                {card.stack.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <Link className="link-arrow" href={`/projects/${project.slug}`}>
                Read the case study <span aria-hidden="true">→</span>
                <span className="sr-only">: {project.title}</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
