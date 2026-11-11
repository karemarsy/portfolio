"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/utils";

/** How long after the last scroll event the cursor stays in its scroll form, in ms. */
const SCROLL_HOLD = 450;
/** Circumference of the progress arc (r = 24). */
const ARC = 2 * Math.PI * 24;

type State = "idle" | "link" | "view" | "scroll";

/**
 * A ring that follows the mouse alongside the normal cursor. While the page scrolls it becomes a
 * scroll indicator: it stretches with speed, shows the direction, and an arc shows how far down the
 * page you are. It grows over links and buttons and reads "View" over project screenshots.
 * Mouse and trackpad only; off when reduced motion is requested.
 */
export function ScrollCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const ring = root?.querySelector<HTMLElement>(".cursor-ring");
    const arc = root?.querySelector<SVGCircleElement>(".cursor-arc circle");
    if (!root || !ring || !arc) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let shown = false;
    let raf = 0;
    let hover: State = "idle";
    let lastScrollY = window.scrollY;
    let lastScrollAt = 0;
    let velocity = 0;
    let direction = 1;

    const enabled = () => fine.matches && !reduce.matches;

    const setState = (state: State) => {
      if (root.dataset.state !== state) root.dataset.state = state;
    };

    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

      const scrolling = performance.now() - lastScrollAt < SCROLL_HOLD;
      velocity *= 0.85;
      if (scrolling) {
        const stretch = clamp(Math.abs(velocity) / 60, 0, 0.6);
        ring.style.transform = `scale(${(1.35 - stretch * 0.35).toFixed(3)}, ${(1.35 + stretch).toFixed(3)})`;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? clamp(window.scrollY / max) : 0;
        arc.style.strokeDashoffset = (ARC * (1 - progress)).toFixed(1);
        root.dataset.dir = direction > 0 ? "down" : "up";
        setState("scroll");
      } else {
        ring.style.transform = "";
        setState(hover);
      }

      const settled = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1 && !scrolling;
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const show = (on: boolean) => {
      shown = on;
      root.classList.toggle("is-on", on);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !enabled()) return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        x = tx;
        y = ty;
        show(true);
      }
      wake();
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      hover = target.closest(".case-frame, .case-visual")
        ? "view"
        : target.closest("a, button, [role='button'], label")
          ? "link"
          : "idle";
      // Orange surfaces get a dark ring so it stays visible.
      root.classList.toggle("on-accent", Boolean(target.closest(".bg-accent, .slab-accent, .btn:not(.btn-ghost)")));
      wake();
    };
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (dy !== 0) direction = Math.sign(dy);
      velocity = velocity * 0.5 + dy * 0.5;
      lastScrollAt = performance.now();
      if (shown) wake();
    };
    const onLeave = () => show(false);
    const onPreference = () => {
      if (!enabled()) show(false);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    fine.addEventListener("change", onPreference);
    reduce.addEventListener("change", onPreference);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      fine.removeEventListener("change", onPreference);
      reduce.removeEventListener("change", onPreference);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true" data-state="idle">
      <span className="cursor-ring" />
      <svg className="cursor-arc" width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="24" strokeDasharray={ARC.toFixed(1)} strokeDashoffset={ARC.toFixed(1)} />
      </svg>
      <svg className="cursor-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M6 1.5v9M2.5 7 6 10.5 9.5 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="cursor-label">View</span>
    </div>
  );
}
