"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/lib/utils";

/** How long after the last scroll event the cursor stays in its scroll form, in ms. */
const SCROLL_HOLD = 450;
/** Circumference of the progress ring (r = 30). */
const ARC = 2 * Math.PI * 30;

type State = "idle" | "link" | "scroll";

/**
 * A ring that follows the mouse alongside the normal cursor. While the page scrolls it becomes a
 * scroll indicator: a disc with a mouse icon whose inner arrow points the way you are scrolling,
 * inside a ring that shows how far down the page you are. It grows over links and buttons.
 * Mouse and trackpad only; off when reduced motion is requested.
 */
export function ScrollCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const arc = root?.querySelector<SVGCircleElement>(".cursor-progress .bar");
    if (!root || !arc) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let shown = false;
    // over elements with their own pointer effect (cards, the Index, the process stage) the ring steps aside
    let off = false;
    let raf = 0;
    let hover: State = "idle";
    let lastScrollY = window.scrollY;
    let lastScrollAt = 0;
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
      if (scrolling) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? clamp(window.scrollY / max) : 0;
        arc.style.strokeDashoffset = (ARC * (1 - progress)).toFixed(1);
        root.dataset.dir = direction > 0 ? "down" : "up";
        setState("scroll");
      } else {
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
      root.classList.toggle("is-on", on && !off);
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
      hover = target.closest("a, button, [role='button'], label") ? "link" : "idle";
      const nowOff = Boolean(target.closest("[data-cursor-off]"));
      if (nowOff !== off) {
        off = nowOff;
        root.classList.toggle("is-on", shown && !off);
      }
      // Orange surfaces get a dark ring so it stays visible.
      root.classList.toggle("on-accent", Boolean(target.closest(".bg-accent, .slab-accent, .btn:not(.btn-ghost)")));
      wake();
    };
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (dy !== 0) direction = Math.sign(dy);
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
      <svg className="cursor-progress" width="68" height="68" viewBox="0 0 68 68" fill="none">
        <circle className="track" cx="34" cy="34" r="30" />
        <circle className="bar" cx="34" cy="34" r="30" strokeDasharray={ARC.toFixed(1)} strokeDashoffset={ARC.toFixed(1)} />
      </svg>
      <svg className="cursor-mouse" width="20" height="28" viewBox="0 0 20 28" fill="none">
        <rect x="1.5" y="1.5" width="17" height="25" rx="8.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      {/* The arrow is its own box over the mouse so its nudge runs on the compositor (an animated
          SVG path makes the browser lay out again every frame). */}
      <svg className="cursor-arrow" width="20" height="28" viewBox="0 0 20 28" fill="none">
        <path
          d="M10 9.5v8M6.75 14.5 10 17.75l3.25-3.25"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
