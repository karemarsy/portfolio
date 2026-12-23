"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { primeTransforms } from "@/lib/motion/prime";
import { prefersReducedMotion } from "@/lib/motion/reduced";
import { clamp } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/** How far outside a magnetic element the pull starts, in px. */
const MAGNET_REACH = 40;
const MAGNET_MAX_X = 8;
const MAGNET_MAX_Y = 6;

/** Section headings rise in line by line; Index rows and the process phases stagger in. */
function entrances() {
  const ctx = gsap.context(() => {
    const rise = { y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: "power3.out" };
    const heads = gsap.utils
      .toArray<HTMLElement>(".sec-head, #about .wrap, .proc-side, #contact .wrap")
      .map((el) => [el, el.querySelectorAll(".depth, h2:not(.ct-h), .proc-lede, .sec-head p")] as const);
    // Read every target before the first tween writes its starting position, and measure the
    // triggers only after all the writes: one layout of the page instead of one per entrance.
    primeTransforms([
      ...heads.flatMap(([, lines]) => [...lines]),
      ...document.querySelectorAll("#index .index-title, #index .row, #build .phases li"),
    ]);
    const pending: [gsap.core.Tween, ScrollTrigger.Vars][] = [];
    const enter = (targets: gsap.TweenTarget, vars: gsap.TweenVars, when: ScrollTrigger.Vars) =>
      pending.push([gsap.from(targets, { ...vars, paused: true }), when]);
    heads.forEach(([el, lines]) => {
      if (lines.length) enter(lines, rise, { trigger: el, start: "top 82%" });
    });
    if (document.getElementById("index"))
      enter(
        "#index .index-title, #index .row",
        { y: 24, opacity: 0, duration: 0.7, stagger: 0.04, ease: "power3.out" },
        { trigger: "#index", start: "top 80%" },
      );
    if (document.getElementById("build"))
      enter(
        "#build .phases li",
        { x: -16, opacity: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" },
        { trigger: "#build", start: "top 70%" },
      );
    pending.forEach(([animation, when]) => ScrollTrigger.create({ ...when, animation }));
  });
  return () => ctx.revert();
}

/**
 * Page-wide motion: the shared entrances above (off under reduced motion), and elements marked
 * `data-magnetic` leaning toward a nearby pointer (mouse or trackpad only).
 */
export function MotionEffects() {
  useEffect(() => (prefersReducedMotion() ? undefined : entrances()), []);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last: PointerEvent | null = null;
    let magnets: HTMLElement[] = [];

    const enabled = () => fine.matches && !reduce.matches;
    const collectMagnets = () => {
      magnets = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
    };

    const resetMagnets = () => magnets.forEach((el) => (el.style.translate = ""));

    const update = () => {
      frame = 0;
      const e = last;
      if (!e) return;

      for (const el of magnets) {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width / 2 + MAGNET_REACH && Math.abs(dy) < r.height / 2 + MAGNET_REACH;
        el.style.translate = near
          ? `${clamp(dx * 0.16, -MAGNET_MAX_X, MAGNET_MAX_X).toFixed(1)}px ${clamp(dy * 0.22, -MAGNET_MAX_Y, MAGNET_MAX_Y).toFixed(1)}px`
          : "";
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !enabled()) return;
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLeave = () => resetMagnets();
    const onPreferenceChange = () => {
      if (!enabled()) onLeave();
    };

    collectMagnets();
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onLeave, { passive: true });
    fine.addEventListener("change", onPreferenceChange);
    reduce.addEventListener("change", onPreferenceChange);
    return () => {
      cancelAnimationFrame(frame);
      onLeave();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onLeave);
      fine.removeEventListener("change", onPreferenceChange);
      reduce.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return null;
}
