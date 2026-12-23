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
 * Keep the page still while a panel or menu covers it: Lenis pauses (it would otherwise keep
 * scrolling the page under the cover) and the page itself cannot scroll. Returns the undo.
 * Mark the cover `data-lenis-prevent` so its own content can still scroll.
 */
export function lockScroll(): () => void {
  const html = document.documentElement;
  const { overflow } = html.style;
  html.style.overflow = "hidden";
  lenis?.stop();
  return () => {
    html.style.overflow = overflow;
    lenis?.start();
  };
}

/** Jumps longer than this many screens fade out and back in instead of gliding. */
const LONG_JUMP = 1.5;

/** Where an in-page link points: the element, null for "#top" and "#", undefined if missing. */
function anchorTarget(hash: string): HTMLElement | null | undefined {
  if (hash === "#" || hash === "#top") return null;
  return document.getElementById(decodeURIComponent(hash.slice(1))) ?? undefined;
}

/**
 * Smooth scroll for the whole page: Lenis is driven by the GSAP ticker, and ScrollTrigger reads
 * Lenis, so every scrubbed scene moves in step with the scroll. Off under reduced motion.
 *
 * In-page links glide when the target is close. A long jump (the hero's "Start a conversation" is
 * about twenty screens) cannot glide smoothly: it would scrub both laptop scenes on the way and the
 * browser stalls repainting them. So the page fades to its background, moves at once behind the
 * cover, and fades back in once the new place has painted.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    const curtain = Object.assign(document.createElement("div"), { className: "jump-curtain" });
    curtain.setAttribute("aria-hidden", "true");
    document.body.appendChild(curtain);

    const land = (target: HTMLElement | null) => {
      if (!target) return;
      // move keyboard and screen-reader focus with the view, as a native anchor jump does
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const hash = link.getAttribute("href")!;
      const target = anchorTarget(hash);
      if (target === undefined) return;
      e.preventDefault();
      if (hash !== "#") history.pushState(null, "", hash);
      const y = target ? target.getBoundingClientRect().top + window.scrollY : 0;
      gsap.killTweensOf(curtain);
      if (Math.abs(y - window.scrollY) <= window.innerHeight * LONG_JUMP) {
        gsap.set(curtain, { opacity: 0 });
        instance.scrollTo(y, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3), force: true });
        land(target);
        return;
      }
      gsap.to(curtain, {
        opacity: 1,
        duration: 0.22,
        ease: "power1.in",
        onComplete: () => {
          instance.scrollTo(y, { immediate: true, force: true });
          ScrollTrigger.update();
          land(target);
          // two frames: let the new place lay out and paint while it is still covered
          requestAnimationFrame(() =>
            requestAnimationFrame(() => gsap.to(curtain, { opacity: 0, duration: 0.45, ease: "power2.out" })),
          );
        },
      });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.killTweensOf(curtain);
      curtain.remove();
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
