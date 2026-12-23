"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { ProjectEntry } from "@/lib/projects";
import { prefersReducedMotion } from "@/lib/motion/reduced";

gsap.registerPlugin(useGSAP);

const GROUP_LABEL: Record<string, string> = {
  "At ADFinance": "ADFinance",
  "Independent work": "Independent",
  "Client work at Octan Group": "Octan Group",
};

type Props = {
  entries: ProjectEntry[];
  /** Numbering starts here (the home page continues after the four featured projects). */
  start?: number;
  /** When given, non-featured rows are buttons that open the project; otherwise they link to /projects. */
  onOpen?: (slug: string) => void;
  title?: string;
  /** Heading level of the title: h3 under the home page's section heading, h2 under a page's h1. */
  as?: "h2" | "h3";
  /** Count the rows as "N more projects" (under featured work) or as the plain total (a page that lists them all). */
  more?: boolean;
};

/** A compact list of projects. With a mouse, the hovered row's screenshot follows the cursor. */
export function WorkIndex({ entries, start = 1, onOpen, title = "Index", as: Heading = "h3", more = true }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const previewImg = useRef<HTMLImageElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const box = preview.current!;
      const list = root.current!.querySelector("ol")!;
      const px = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3" });
      const py = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3" });
      list.addEventListener("pointermove", (e) => {
        px(e.clientX + 200);
        py(e.clientY);
      });
      // A wheel or trackpad scroll moves the list away without moving the pointer: the browser then
      // sends no pointerleave, and may send a late pointerenter for a row that is already gone.
      // So the pointer's real position decides, checked every frame while the preview is up.
      let lx = -1;
      let ly = -1;
      const track = (e: PointerEvent) => {
        lx = e.clientX;
        ly = e.clientY;
      };
      const over = (el: Element) => {
        const under = lx < 0 ? null : document.elementFromPoint(lx, ly);
        return !!under && el.contains(under);
      };
      let shown = false;
      const watch = () => {
        if (!over(list)) hide();
      };
      const hide = () => {
        if (!shown) return;
        shown = false;
        gsap.ticker.remove(watch);
        gsap.to(box, { opacity: 0, scale: 0.85, duration: 0.3, overwrite: "auto" });
      };
      list.querySelectorAll<HTMLElement>("[data-img]").forEach((row) =>
        row.addEventListener("pointerenter", (e) => {
          lx = e.clientX;
          ly = e.clientY;
          if (!over(row)) return;
          previewImg.current!.src = row.dataset.img!;
          if (!shown) gsap.ticker.add(watch);
          shown = true;
          gsap.to(box, { opacity: 1, scale: 1, rotation: (Math.random() - 0.5) * 6, duration: 0.4, overwrite: "auto" });
        }),
      );
      list.addEventListener("pointerleave", hide);
      window.addEventListener("pointermove", track, { passive: true });
      return () => {
        window.removeEventListener("pointermove", track);
        gsap.ticker.remove(watch);
      };
    },
    { scope: root },
  );

  return (
    <div className="index" id="index" ref={root} data-cursor-off>
      <Heading className="index-title">
        {title} <small>{entries.length} {more ? "more projects" : "projects"}</small>
      </Heading>
      <ol className="rows">
        {entries.map(({ project, group }, i) => {
          const img = project.gallery?.[0]?.src ?? project.image?.src;
          const cells = (
            <>
              <span className="n" aria-hidden="true">
                {String(start + i).padStart(2, "0")}
              </span>
              <span className="t">{project.title}</span>
              <span className="k">{project.kind}</span>
              <span className="y">{GROUP_LABEL[group.title] ?? group.title}</span>
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </>
          );
          return (
            <li key={project.slug}>
              {project.featured ? (
                <Link className="row" href={`/projects/${project.slug}`} data-img={img}>
                  {cells}
                </Link>
              ) : onOpen ? (
                <button type="button" className="row" data-img={img} onClick={() => onOpen(project.slug)}>
                  {cells}
                </button>
              ) : (
                <Link className="row" href={`/projects#${project.slug}`} data-img={img}>
                  {cells}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <div className="preview" ref={preview} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- swapped on hover, never the LCP */}
        <img ref={previewImg} alt="" />
      </div>
    </div>
  );
}
