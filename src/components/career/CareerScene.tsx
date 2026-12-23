"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Laptop } from "@/components/laptop/Laptop";
import { LocalTime } from "@/components/ui/LocalTime";
import { chapters, OCTAN_PROJECTS_SHOWN, type ChapterId } from "@/data/career";
import { site } from "@/data/site";
import { yearAt } from "@/lib/career";
import { setMarkerLabel } from "@/lib/motion/marker";
import { getLenis } from "@/lib/motion/SmoothScroll";
import { prefersReducedMotion } from "@/lib/motion/reduced";
import { ChapterWindow } from "./ChapterWindow";
import { Dock } from "./Dock";
import { TimeBar, timePos } from "./TimeBar";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Focus = "boot" | ChapterId | "all";

const MARKER: Record<Focus, string> = {
  boot: "Career · booting up",
  octan: "Window · Octan Group",
  freelance: "Window · Freelance",
  adfinance: "Window · ADFinance",
  all: "All of it",
};

/**
 * Since 2016, on one laptop: it opens and boots as you scroll, each chapter opens as a window in
 * order, the dock's apps are the tools, and the time bar shows each chapter at its real length.
 * Reduced motion: the open laptop with all three windows side by side, no pinning.
 */
export function CareerScene() {
  const root = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = root.current!.closest("section")!;
      const q = gsap.utils.selector(root);
      const laptop = laptopRef.current!;
      const zoomEl = zoomRef.current!;
      const lid = lidRef.current!;
      const screen = screenRef.current!;
      const head = q(".strata-head")[0] as HTMLElement;
      const boot = q(".boot")[0] as HTMLElement;
      const allcard = q(".allcap")[0] as HTMLElement;
      const tline = q(".tline")[0] as HTMLElement;
      const wins = q(".win") as HTMLElement[];
      const apps = q(".dapp") as HTMLButtonElement[];
      const byId = (id: ChapterId) => wins.find((w) => w.dataset.chapter === id)!;
      const [wO, wF, wA] = (["octan", "freelance", "adfinance"] as ChapterId[]).map(byId);
      const segs = q(".tline .seg") as HTMLElement[];
      const labs = q(".tline .lab") as HTMLElement[];
      const ph = q(".tline .ph")[0] as HTMLElement;
      const yr = q(".yr")[0] as HTMLElement;
      const cnt = q(".cnt")[0] as HTMLElement;
      const cal = q(".cal i") as HTMLElement[];
      const tiles = q(".shots i") as HTMLElement[];
      const reduced = prefersReducedMotion();
      const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      // Every listener is removed on cleanup: the hook can run twice on the same nodes (Strict Mode, a remount).
      const offs: (() => void)[] = [];
      const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
        el.addEventListener(type, fn as EventListener);
        offs.push(() => el.removeEventListener(type, fn as EventListener));
      };
      const offAll = () => offs.splice(0).forEach((off) => off());

      const fit = () =>
        Math.min((window.innerWidth * 0.92) / laptop.offsetWidth, (window.innerHeight - 150) / ((laptop.offsetWidth / 16) * 10.3));
      const hinge = (y: number) => y - (window.innerHeight / 2 + laptop.offsetHeight / 2);
      // The open laptop hangs just under the nav. When the screen's width is what limits it (a phone),
      // it is much shorter than the view, so centre it on the screen (the nav hides here) instead of leaving a gap below.
      const openY = () => {
        const h = laptop.offsetHeight * fit();
        const byWidth = (window.innerWidth * 0.92) / laptop.offsetWidth < (window.innerHeight - 150) / ((laptop.offsetWidth / 16) * 10.3);
        return hinge(byWidth ? Math.max(76 + h, (window.innerHeight + h) / 2) : 76 + h);
      };
      const parkX: Record<ChapterId, () => number> = {
        octan: () => -screen.offsetWidth * 0.335,
        freelance: () => screen.offsetWidth * 0.335,
        adfinance: () => 0,
      };

      // The story: playhead, Octan's year counter and its pile of projects.
      let lastY = -1;
      let lastN = -1;
      function story(t: number) {
        const y = yearAt(t);
        if (Math.abs(y - lastY) > 0.001) {
          lastY = y;
          ph.style.left = `${timePos(y)}%`;
          chapters.forEach((c, i) => {
            segs[i].style.setProperty("--f", String(Math.min(1, Math.max(0, (y - c.start) / (c.end - c.start)))));
            labs[i].style.setProperty("--o", y >= c.start - 0.05 ? "1" : "0.35");
          });
          const oy = Math.min(2025, Math.floor(y));
          yr.textContent = String(oy);
          cal.forEach((c) => c.classList.toggle("on", Number(c.dataset.y) <= oy));
        }
        // counts up from the projects the index shows to the 20+ built, so it never reads below what is listed
        const n = Math.round(OCTAN_PROJECTS_SHOWN + Math.min(1, Math.max(0, (t - 2.3) / 2.2)) * (20 - OCTAN_PROJECTS_SHOWN));
        if (n !== lastN) {
          lastN = n;
          cnt.textContent = n === 20 ? "20+" : String(n);
          tiles.forEach((x, i) => x.classList.toggle("on", i < n));
        }
      }

      // Which window is in front, which app is picked, which window is zoomed in "All of it".
      let focus: Focus | null = null;
      let shown = 0;
      let picked: HTMLButtonElement | null = null;
      let zoomed: HTMLElement | null = null;
      const order = (w: HTMLElement) => wins.indexOf(w);

      function paint() {
        const usedBy = picked?.dataset.chapters?.split(",") ?? null;
        wins.forEach((w, k) => {
          const id = w.dataset.chapter as ChapterId;
          const visible = k < shown;
          const uses = !!usedBy?.includes(id);
          w.classList.toggle("uses", uses);
          w.style.setProperty("--tc", picked ? picked.style.getPropertyValue("--tc") : "");
          w.classList.toggle("dim", !!picked && !uses && visible);
          w.classList.toggle("back", !picked && visible && (focus === "all" ? !!zoomed && zoomed !== w : id !== focus));
          w.classList.toggle("zoomable", focus === "all");
          w.classList.toggle("zoomed", zoomed === w);
          w.setAttribute("aria-expanded", String(zoomed === w));
        });
        apps.forEach((b) => b.classList.toggle("on", focus === "all" || (b.dataset.chapters ?? "").split(",").includes(String(focus))));
      }
      function setFocus(f: Focus, n: number) {
        if (f === focus && n === shown) return;
        if (f !== "all" && zoomed) unzoom(true);
        focus = f;
        shown = n;
        paint();
        wins.forEach((w) => (w.tabIndex = f === "all" ? 0 : -1));
        if (!reduced) setMarkerLabel(MARKER[f]);
      }
      const pick = (b: HTMLButtonElement | null) => {
        picked = b;
        apps.forEach((x) => x.classList.toggle("sel", x === b));
        paint();
      };
      // On a phone the icons are too small to tap (16 across the screen), and the windows and the
      // Experience list already say where each tool was used: the dock only lights up with the scroll.
      const dockEl = apps[0]?.parentElement;
      const lookOnly = touch && window.matchMedia("(max-width: 860px)").matches;
      if (dockEl && lookOnly) {
        dockEl.inert = true;
        offs.push(() => (dockEl.inert = false));
      }
      if (!lookOnly)
        apps.forEach((b) => {
          if (!touch) {
            on(b, "pointerenter", () => pick(b));
            on(b, "pointerleave", () => pick(null));
          }
          on(b, "focus", () => pick(b));
          on(b, "blur", () => pick(null));
          on(b, "click", () => pick(picked === b ? null : b));
        });

      function unzoom(instant = false) {
        if (!zoomed) return;
        const w = zoomed;
        const id = w.dataset.chapter as ChapterId;
        gsap.to(w, { x: parkX[id](), y: 14, scale: 0.5, duration: instant || reduced ? 0 : 0.5, ease: "power3.inOut" });
        w.style.zIndex = String(2 + order(w));
        zoomed = null;
        paint();
      }
      function zoom(w: HTMLElement) {
        if (zoomed === w) return unzoom();
        if (zoomed) unzoom();
        zoomed = w;
        w.style.zIndex = "20";
        gsap.to(w, { x: 0, y: 0, scale: 1, duration: reduced ? 0 : 0.6, ease: "power3.out" });
        paint();
      }
      wins.forEach((w) => {
        on(w, "click", () => void (focus === "all" && zoom(w)));
        on(w, "keydown", (e) => {
          if (focus !== "all") return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            zoom(w);
          }
          if (e.key === "Escape") unzoom();
        });
      });

      gsap.set(wins, { xPercent: -50, yPercent: -50 });

      if (reduced) {
        const place = () => {
          gsap.set(zoomEl, { scale: fit(), y: openY() });
          wins.forEach((w) => gsap.set(w, { autoAlpha: 1, x: parkX[w.dataset.chapter as ChapterId](), y: 14, scale: 0.5 }));
        };
        place();
        boot.style.display = "none";
        head.style.opacity = "0";
        gsap.set([allcard, tline], { autoAlpha: 1 });
        story(9);
        setFocus("all", 3);
        on(window, "resize", place);
        return offAll;
      }

      const line = wA.querySelector<SVGPathElement>(".line")!;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" }, onUpdate: () => sync(tl.time()) });
      // 1 · a closed laptop, seen at an angle so its thickness shows, opens and boots
      tl.fromTo(laptop, { rotationX: -40, rotationY: -32 }, { rotationX: -16, rotationY: 0, duration: 1 }, 0)
        .fromTo(
          zoomEl,
          { scale: () => fit() * 0.42, x: () => window.innerWidth * 0.08, y: () => hinge(window.innerHeight * 0.5) },
          { scale: () => fit() * 0.64, x: 0, y: () => hinge(window.innerHeight * 0.88), duration: 1 },
          0,
        )
        .fromTo(lid, { rotationX: -76 }, { rotationX: 4, duration: 1, ease: "power2.out" }, 0)
        .fromTo(boot, { "--bp": "0%" }, { "--bp": "100%", duration: 0.5, ease: "none" }, 0.55)
        .to(boot, { autoAlpha: 0, duration: 0.25 }, 1.05)
        .to(head, { autoAlpha: 0, duration: 0.4 }, 0.85)
        // 2 · it comes closer until the screen fills the view
        .to(laptop, { rotationX: 0, duration: 0.9 }, 1.1)
        .to(zoomEl, { scale: () => fit(), y: openY, duration: 0.9 }, 1.1)
        .to(lid, { rotationX: 0, duration: 0.9 }, 1.1)
        // 3 · Octan: the long chapter, years tick by and the projects pile up
        .fromTo(tline, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 1.9)
        .fromTo(wO, { autoAlpha: 0, y: 70, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 2.0)
        // 4 · online: Octan steps aside, the freelance window opens
        .to(wO, { x: parkX.octan, y: 14, scale: 0.5, duration: 0.8 }, 4.65)
        .fromTo(wF, { autoAlpha: 0, y: 70, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 4.8)
        .fromTo(wF.querySelectorAll(".jobs li"), { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.18, ease: "power2.out" }, 5.1)
        // 5 · ADFinance: now
        .to(wF, { x: parkX.freelance, y: 14, scale: 0.5, duration: 0.8 }, 6.05)
        .fromTo(wA, { autoAlpha: 0, y: 70, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 6.2)
        .fromTo(line, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power1.inOut" }, 6.5)
        // 6 · all of it, side by side
        .to(wA, { y: 14, scale: 0.5, duration: 0.8 }, 7.4)
        .fromTo(allcard, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 7.6)
        .to({}, { duration: 0.8 });

      function sync(t: number) {
        story(t);
        if (t >= 7.45) setFocus("all", 3);
        else if (t >= 6.3) setFocus("adfinance", 3);
        else if (t >= 4.9) setFocus("freelance", 2);
        else if (t >= 2.15) setFocus("octan", 1);
        else setFocus("boot", 0);
      }

      sync(0);
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        animation: tl,
        scrub: 1,
        invalidateOnRefresh: true,
        // scrub only follows scroll *changes*, and the first refresh resets to 0: when the trigger is
        // measured, finish any scrub in flight and jump to where the page is (a reload restores the scroll)
        onRefresh: (self) => {
          self.getTween()?.progress(1);
          tl.progress(self.progress);
          sync(tl.time()); // ScrollTrigger may have moved the timeline silently, without onUpdate
        },
      });

      // Tabbing into the dock while the lid is still closed would focus buttons nobody can see:
      // move the scene on to the open laptop first.
      const OPEN = 2.2;
      if (dockEl && !lookOnly)
        on(dockEl, "focusin", () => {
          if (tl.time() >= OPEN) return;
          const y = st.start + (OPEN / tl.duration()) * (st.end - st.start);
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { immediate: true });
          else window.scrollTo({ top: y });
        });
      return offAll;
    },
    { scope: root },
  );

  return (
    <div className="strata-pin" ref={root}>
      <div className="strata-head">
        <p className="depth eyebrow">
          <span aria-hidden="true" />
          Career · 2016 → now
        </p>
        <h2 className="display" id="career-title">
          Since 2016, on one laptop
        </h2>
        <p>
          Nine years building Octan Group, a year freelancing, and now fintech at ADFinance. Each chapter opens as a
          window; the apps in the dock are my tools.
        </p>
      </div>
      <div className="lap-stage">
        <Laptop zoomRef={zoomRef} laptopRef={laptopRef} lidRef={lidRef} screenRef={screenRef}>
          <div className="boot" aria-hidden="true">
            <b>A. KAREMA</b>
            <i />
            <small>Loading since 2016…</small>
          </div>
          <div className="menubar" aria-hidden="true">
            <b>AK</b>
            <span>Career</span>
            <span>2016 → now</span>
            <span className="sp" />
            <span className="hint hover-only">Point at an app to see where I used it</span>
            <LocalTime timeZone={site.timeZone} />
          </div>
          <div className="wins">
            {chapters.map((chapter, i) => (
              <ChapterWindow key={chapter.id} chapter={chapter} order={i} />
            ))}
          </div>
          <div className="allcap" id="allcard">
            <b>All of it</b>
            <span>
              <em>10</em> years
            </span>
            <span>
              <em>3</em> chapters
            </span>
            <span>
              <em>16</em> tools
            </span>
            <span className="hover-only">Click a window to read it</span>
          </div>
          <TimeBar />
          <Dock />
        </Laptop>
      </div>
    </div>
  );
}
