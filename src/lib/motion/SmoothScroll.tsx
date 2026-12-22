"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { prefersReducedMotion } from "./reduced";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/** The running Lenis instance, or null under reduced motion or before mount. */
export function getLenis(): Lenis | null {
  return lenis;
}

/**
 * Smooth scroll for the whole page: Lenis is driven by the GSAP ticker, and ScrollTrigger reads
 * Lenis, so every scrubbed scene moves in step with the scroll. Off under reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
