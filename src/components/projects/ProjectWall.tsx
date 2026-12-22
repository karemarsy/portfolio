"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import type { ProjectEntry } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { ProjectOverlay } from "./ProjectOverlay";

/** Neighbours across a row are this many projects apart; down a column they run in order. */
const COL_STEP = 3;
/** Pointer travel (px) below which a press counts as a click, not a drag. */
const CLICK_SLOP = 7;
/** Per-frame (60 fps) easing of the wall towards its target, the cursor, and the lens strength. */
const FOLLOW = 0.9;
const CURSOR_FOLLOW = 0.88;
const LENS_FOLLOW = 0.92;
/** Dome: how much tiles stretch outward towards the edges, and how hard the cursor pushes them apart. */
const BULGE = 0.15;
const PUSH = 0.25;

type Variant = "page" | "section";
type Pt = { x: number; y: number };
type Grid = { width: number; height: number; w: number; h: number; stepX: number; stepY: number; cols: number; rows: number };

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Wrap a coordinate into [-period/2, period/2) so the pool of tiles repeats forever. */
const wrap = (v: number, period: number) => mod(v + period / 2, period) - period / 2;
const projectAt = (col: number, row: number, n: number) => mod(row + col * COL_STEP, n);

function measure(width: number, height: number, n: number): Grid {
  const w = clamp(width / 3.12, 245, 560);
  const h = w * 0.78;
  const gap = Math.max(6, w * 0.018);
  const stepX = w + gap;
  const stepY = h + gap;
  // Whole periods of `n` keep the wrapped seams free of repeats next to each other.
  const cols = Math.ceil((Math.ceil(width / stepX) + 2) / n) * n;
  const rows = Math.ceil((Math.ceil(height / stepY) + 2) / n) * n;
  return { width, height, w, h, stepX, stepY, cols, rows };
}

/** CSS matrix3d that maps a w×h box (origin top-left) onto the quad tl, tr, bl, br. */
function quadMatrix([p0, p1, p2, p3]: Pt[], w: number, h: number) {
  const sx = p0.x - p1.x + p3.x - p2.x;
  const sy = p0.y - p1.y + p3.y - p2.y;
  let a, b, d, e, g, k;
  if (Math.abs(sx) < 1e-6 && Math.abs(sy) < 1e-6) {
    a = p1.x - p0.x; b = p2.x - p0.x; d = p1.y - p0.y; e = p2.y - p0.y; g = 0; k = 0;
  } else {
    const dx1 = p1.x - p3.x, dx2 = p2.x - p3.x, dy1 = p1.y - p3.y, dy2 = p2.y - p3.y;
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den;
    k = (dx1 * sy - sx * dy1) / den;
    a = p1.x - p0.x + g * p1.x; b = p2.x - p0.x + k * p2.x;
    d = p1.y - p0.y + g * p1.y; e = p2.y - p0.y + k * p2.y;
  }
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${p0.x},${p0.y},0,1)`;
}

type Props = {
  entries: ProjectEntry[];
  /**
   * `page`: full screen; wheel, drag and arrow keys move the wall.
   * `section`: pinned inside a scrolling page; page scroll moves the wall down through every project, then the page moves on.
   */
  variant?: Variant;
};

/**
 * Infinite dome of project tiles. The wall glides towards wherever the wheel, drag or page scroll puts it,
 * tiles bulge outward towards the edges, and the cursor pushes nearby tiles apart.
 */
export function ProjectWall({ entries, variant = "page" }: Props) {
  const isPage = variant === "page";
  const n = entries.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [grid, setGrid] = useState<Grid | null>(null);
  const [open, setOpen] = useState<ProjectEntry | null>(null);
  const [dragging, setDragging] = useState(false);
  const [explored, setExplored] = useState(false);

  // Motion state, read and written every frame without re-rendering.
  // target*: where input wants the wall; x/y: where it is, gliding after the target.
  const m = useRef({
    x: 0, y: 0, targetX: 0, targetY: 0, scrollY: 0,
    cursorX: 0, cursorY: 0, cursorTargetX: 0, cursorTargetY: 0, lens: 0, lensTarget: 0,
    pointer: -1, dragX: 0, dragY: 0, dragStartX: 0, dragStartY: 0, moved: 0, pressed: -1,
    reduced: false, visible: true, explored: false, current: -1,
  });

  // Measure the stage and follow its size; pause the work while it is off screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const s = m.current;
    const update = () => {
      s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { width, height } = stage.getBoundingClientRect();
      setGrid((prev) => (prev && prev.width === width && prev.height === height ? prev : measure(width, height, n)));
    };
    const first = requestAnimationFrame(update);
    const resize = new ResizeObserver(update);
    resize.observe(stage);
    const seen = new IntersectionObserver(([entry]) => (s.visible = entry.isIntersecting));
    seen.observe(stage);
    return () => {
      cancelAnimationFrame(first);
      resize.disconnect();
      seen.disconnect();
    };
  }, [n]);

  // The full-screen wall owns the viewport, so the page itself must not scroll.
  useEffect(() => {
    if (!isPage) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [isPage]);

  // Frame loop: glide, lens and the dome projection of every tile.
  useEffect(() => {
    if (!grid) return;
    const s = m.current;
    const { width, height, w, h, stepX, stepY, cols, rows } = grid;
    const periodX = cols * stepX;
    const periodY = rows * stepY;
    const reach = stepX * 1.5;
    let frame = 0;
    let last = performance.now();

    const warp = (px: number, py: number): Pt => {
      const nx = px / (width / 2);
      const ny = py / (height / 2);
      const f = 1 + BULGE * (nx * nx + ny * ny);
      const wx = px * f;
      const wy = py * f;
      const dx = wx - s.cursorX;
      const dy = wy - s.cursorY;
      const push = PUSH * s.lens * Math.exp(-(dx * dx + dy * dy) / (reach * reach));
      return { x: wx + dx * push, y: wy + dy * push };
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const k = Math.min(now - last, 64) / 16.67;
      last = now;
      if (!s.visible) return;

      // Section: page scroll drives the wall down through every project, one pixel for one pixel.
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const travel = rect.height - window.innerHeight;
        const scrolled = clamp(-rect.top, 0, Math.max(0, travel));
        s.targetY += s.scrollY - scrolled;
        s.scrollY = scrolled;
        if (scrolled > 8 && !s.explored) {
          s.explored = true;
          setExplored(true);
        }
      }

      const blend = s.reduced ? 1 : 1 - Math.pow(FOLLOW, k);
      s.x += (s.targetX - s.x) * blend;
      s.y += (s.targetY - s.y) * blend;
      const follow = 1 - Math.pow(CURSOR_FOLLOW, k);
      s.cursorX += (s.cursorTargetX - s.cursorX) * follow;
      s.cursorY += (s.cursorTargetY - s.cursorY) * follow;
      // The lens relaxes while the wall is moving fast, like a camera refocusing.
      const calm = 1 / (1 + (Math.abs(s.targetX - s.x) + Math.abs(s.targetY - s.y)) / 40);
      const lensGoal = s.reduced ? 0 : s.lensTarget * calm;
      s.lens += (lensGoal - s.lens) * (1 - Math.pow(LENS_FOLLOW, k));

      // Counter: the project in the middle of the wall.
      const current = projectAt(Math.round(-s.x / stepX), Math.round(-s.y / stepY), n);
      if (current !== s.current && counterRef.current) {
        s.current = current;
        counterRef.current.textContent = `${String(current + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")} · ${entries[current].project.title}`;
      }

      tileRefs.current.forEach((el, i) => {
        if (!el) return;
        const col = (i % cols) - Math.floor(cols / 2);
        const row = Math.floor(i / cols) - Math.floor(rows / 2);
        const px = wrap(col * stepX + s.x, periodX);
        const py = wrap(row * stepY + s.y, periodY);
        // Off-screen tiles leave rendering entirely, so only the tiles on screen become GPU layers.
        // (Hundreds of hidden layers on a large retina screen exhaust GPU memory and tiles paint blank.)
        const visible = Math.abs(px) < width / 2 + stepX && Math.abs(py) < height / 2 + stepY;
        const shown = el.dataset.shown === "1";
        if (visible !== shown) {
          el.dataset.shown = visible ? "1" : "0";
          el.style.display = visible ? "" : "none";
        }
        if (!visible) return;

        const corners = [
          warp(px - w / 2, py - h / 2),
          warp(px + w / 2, py - h / 2),
          warp(px - w / 2, py + h / 2),
          warp(px + w / 2, py + h / 2),
        ].map((c) => ({ x: c.x + width / 2, y: c.y + height / 2 }));
        el.style.transform = quadMatrix(corners, w, h);

        const dx = s.cursorX - px;
        const dy = s.cursorY - py;
        const near = Math.exp(-(dx * dx + dy * dy) / (reach * reach));
        el.style.setProperty("--dim", (0.18 + 0.5 * s.lens * (1 - near)).toFixed(3));
        const img = imageRefs.current[i];
        if (img) {
          const driftX = clamp(dx / reach, -1, 1) * 12 * s.lens;
          const driftY = clamp(dy / reach, -1, 1) * 12 * s.lens;
          // 2D transform: stays inside the tile's layer instead of creating a second one.
          img.style.transform = `translate(${driftX}px, ${driftY}px) scale(1.04)`;
        }
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [grid, entries, n]);

  // Wheel and trackpad. Full screen: both axes move the wall. Section: only sideways, so the page keeps scrolling.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!isPage && !sideways) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1;
      const s = m.current;
      s.targetX -= e.deltaX * unit;
      if (isPage) s.targetY -= e.deltaY * unit;
      if (!s.explored) {
        s.explored = true;
        setExplored(true);
      }
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [isPage]);

  // Arrow keys move the full-screen wall by most of a tile (in a section they keep scrolling the page).
  useEffect(() => {
    if (!isPage || !grid) return;
    const onKey = (e: KeyboardEvent) => {
      if (open) return;
      const s = m.current;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [grid.stepX * 0.7, 0],
        ArrowRight: [-grid.stepX * 0.7, 0],
        ArrowUp: [0, grid.stepY * 0.7],
        ArrowDown: [0, -grid.stepY * 0.7],
        PageUp: [0, grid.stepY * 0.7],
        PageDown: [0, -grid.stepY * 0.7],
      };
      const move = moves[e.key];
      if (!move) return;
      e.preventDefault();
      s.targetX += move[0];
      s.targetY += move[1];
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isPage, open, grid]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const s = m.current;
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-project]");
    s.pressed = tile ? Number(tile.dataset.project) : -1;
    s.pointer = e.pointerId;
    s.moved = 0;
    s.dragX = e.clientX;
    s.dragY = e.clientY;
    s.dragStartX = s.targetX;
    s.dragStartY = s.targetY;
    stageRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = m.current;
    if (e.pointerType === "mouse" && grid) {
      const rect = stageRef.current!.getBoundingClientRect();
      s.cursorTargetX = e.clientX - rect.left - grid.width / 2;
      s.cursorTargetY = e.clientY - rect.top - grid.height / 2;
      s.lensTarget = 1;
    }
    if (e.pointerId !== s.pointer) return;
    const dx = e.clientX - s.dragX;
    const dy = e.clientY - s.dragY;
    s.moved = Math.max(s.moved, Math.hypot(dx, dy));
    const speed = e.pointerType === "touch" ? 2.5 : 1.5;
    s.targetX = s.dragStartX + dx * speed;
    // In a section, vertical movement belongs to the page scroll.
    if (isPage) s.targetY = s.dragStartY + dy * speed;
    if (s.moved >= CLICK_SLOP && !dragging) {
      setDragging(true);
      if (!s.explored) {
        s.explored = true;
        setExplored(true);
      }
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const s = m.current;
    if (e.pointerId !== s.pointer) return;
    const pressed = s.pressed;
    s.pointer = -1;
    s.pressed = -1;
    setDragging(false);
    if (stageRef.current?.hasPointerCapture(e.pointerId)) stageRef.current.releasePointerCapture(e.pointerId);
    // A touch that turns into a page scroll ends in pointercancel, which never opens a project.
    if (e.type === "pointerup" && s.moved < CLICK_SLOP && pressed >= 0) setOpen(entries[pressed]);
  };

  const travel = grid ? (n - 1) * grid.stepY : 0;

  return (
    <>
      {isPage && <h1 className="sr-only">Projects by {site.name}</h1>}
      {/* Section: a tall track whose sticky child pins the wall while the page scroll drives it. */}
      <div
        ref={isPage ? undefined : trackRef}
        className={isPage ? "contents" : "wall-track"}
        style={isPage ? undefined : { height: `calc(100svh + ${Math.round(travel)}px)` }}
      >
        <div className={isPage ? "contents" : "wall-sticky"}>
          <div className={cn("wall-frame", isPage ? "is-page" : "is-section")}>
            <div
              ref={stageRef}
              className={cn("wall", dragging && "is-dragging")}
              style={grid ? ({ "--tw": `${grid.w}px`, "--th": `${grid.h}px` } as React.CSSProperties) : undefined}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onLostPointerCapture={onPointerUp}
              onPointerLeave={() => (m.current.lensTarget = 0)}
              onDragStart={(e) => e.preventDefault()}
              aria-hidden="true"
            >
              {grid &&
                Array.from({ length: grid.cols * grid.rows }, (_, i) => {
                  const col = (i % grid.cols) - Math.floor(grid.cols / 2);
                  const row = Math.floor(i / grid.cols) - Math.floor(grid.rows / 2);
                  const index = projectAt(col, row, n);
                  const { project } = entries[index];
                  return (
                    <div
                      key={i}
                      data-project={index}
                      ref={(el) => {
                        tileRefs.current[i] = el;
                      }}
                      className="wall-tile"
                    >
                      <span
                        className="wall-img"
                        ref={(el) => {
                          imageRefs.current[i] = el;
                        }}
                      >
                        {project.image && (
                          // Eager: tiles move by transform, so lazy loading can leave them blank mid-scroll.
                          // Only one image per project, so the browser fetches each once.
                          <Image
                            src={project.image.src}
                            alt=""
                            fill
                            sizes="(max-width: 760px) 70vw, 560px"
                            loading="eager"
                            draggable={false}
                          />
                        )}
                      </span>
                      <span className="wall-name">{project.title}</span>
                      <span className="wall-meta">{project.kind}</span>
                    </div>
                  );
                })}
            </div>

            {isPage && (
              <header className="wall-bar">
                <Link className="brand" href="/">
                  {site.shortName}
                </Link>
                <Link className="wall-pill" href="/#contact">
                  Get in touch
                </Link>
              </header>
            )}

            <nav className="wall-index" aria-label="Projects">
              <ul>
                {entries.map((entry) => (
                  <li key={entry.project.slug}>
                    <button type="button" className="wall-pill" onClick={() => setOpen(entry)}>
                      {entry.project.title}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="wall-dock">
              {isPage ? (
                <Link className="wall-pill" href="/#work">
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M14 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Home
                </Link>
              ) : (
                <>
                  <span ref={counterRef} className="wall-pill wall-count" aria-hidden="true" />
                  <Link className="wall-pill" href="/projects" aria-label="Open the projects in full screen">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </>
              )}
              <p className={cn("wall-pill wall-hint", explored && "is-gone")} aria-hidden="true">
                {isPage ? "Drag or scroll to explore" : "Scroll to explore, click to open"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ProjectOverlay entry={open} onClose={() => setOpen(null)} />
    </>
  );
}
