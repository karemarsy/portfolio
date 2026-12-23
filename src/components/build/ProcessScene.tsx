"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Laptop } from "@/components/laptop/Laptop";
import { LocalTime } from "@/components/ui/LocalTime";
import { phases, stepOf, steps } from "@/data/process";
import { site } from "@/data/site";
import { setMarkerLabel } from "@/lib/motion/marker";
import { primeTransforms } from "@/lib/motion/prime";
import { prefersReducedMotion } from "@/lib/motion/reduced";
import { getLenis } from "@/lib/motion/SmoothScroll";
import { Dashboard } from "./Dashboard";
import { PhaseList } from "./PhaseList";
import { Board } from "./panels/Board";
import { Code } from "./panels/Code";
import { DataModel } from "./panels/DataModel";
import { Design } from "./panels/Design";
import { Run } from "./panels/Run";
import { Security } from "./panels/Security";
import { Ship } from "./panels/Ship";
import { Tests } from "./panels/Tests";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Phase k starts at S(k) on the timeline; the last one ends at END. */
const S = (k: number) => 0.8 + k * 1.2;
const END = S(8) + 0.3;
/** Where a phase's own animations have all finished: the moment a jump lands on. */
const jumpTime = (k: number) => (k === 7 ? END : S(k) + 0.92);
const phaseAt = (t: number) => Math.max(0, Math.min(7, Math.floor((t - 0.8) / 1.2)));

/**
 * One made-up project, from an idea to live, on an angled laptop. Each phase replaces the last in
 * the same window as you scroll; at the end the live product slides in, in a browser window.
 * Reduced motion: no pinning, and the phase buttons switch the screen instantly.
 */
export function ProcessScene() {
  const root = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  // The jump is set up inside the GSAP context, where the timeline and trigger live.
  const jump = useRef<(k: number) => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const section = root.current!.closest("section")!;
      const q = gsap.utils.selector(root);
      const stage = q(".proc-stage")[0] as HTMLElement;
      const list = q(".phases")[0] as HTMLElement;
      const zoomEl = zoomRef.current!;
      const lap = laptopRef.current!;
      const live = q("#pPhone")[0] as HTMLElement;
      const panels = q(".pp") as HTMLElement[];
      const P = (k: number, s: string) => panels[k].querySelectorAll(s);
      const reduced = prefersReducedMotion();

      const phone = window.matchMedia("(max-width: 860px)");
      // on a phone the stage is only the room under the text, so the laptop may fill more of its height
      const fitP = () =>
        Math.min((stage.clientWidth * 0.8) / 1100, (stage.clientHeight * (phone.matches ? 0.8 : 0.7)) / 708);
      // on a phone the tilted laptop reads low in its box: lift it so it looks centred in the room under the text
      const yP = () => -(lap.offsetHeight / 2) * (1 - fitP()) - (phone.matches ? 127 : 50) * fitP();
      // On a phone the text sits above the laptop and grows or shrinks with the step. Give the stage the room
      // under the tallest step's text, so the laptop never covers the text and sits centred in what is left.
      const side = q(".proc-side")[0] as HTMLElement;
      const room = () => {
        stage.style.top = stage.style.height = "";
        if (!phone.matches) return;
        list.classList.add("measure"); // every step open at once, for one read
        const items = [...list.children] as HTMLElement[];
        const heights = items.map((li) => li.offsetHeight);
        const textBottom = side.offsetTop + side.offsetHeight - heights.reduce((a, b) => a + b, 0) + Math.max(...heights);
        list.classList.remove("measure");
        stage.style.top = `${Math.ceil(textBottom + 12)}px`;
        stage.style.height = "auto";
      };

      // Read every element's transform before the timeline writes anything (see primeTransforms):
      // otherwise building it lays the page out again for each tween, most of a second on a phone.
      const warmed = new WeakSet<Element>();
      const warm = (box: Element) => {
        if (warmed.has(box)) return;
        warmed.add(box);
        primeTransforms([box, ...box.querySelectorAll("*")]);
      };

      const setup = contextSafe!(() => {
        let last = -1;
        function setPhase(k: number, f: number) {
          list.style.setProperty("--p", String(f));
          if (k === last) return;
          last = k;
          setCur(k);
          setMarkerLabel(`Process · ${steps[stepOf(k)].marker}`);
        }

        const follow = () => {
          const t = tl.time();
          setPhase(phaseAt(t), Math.min(1, Math.max(0, (t - 0.8) / (S(8) - 0.8))));
        };
        // Whatever was not read in idle time yet (see below), read now, before anything is written.
        primeTransforms([zoomEl, lap]);
        [...q(".pwin"), live].forEach(warm);

        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power2.out" },
          onUpdate: () => follow(),
        });
        room();
        // arrive: the laptop swings in at an angle, sized to the stage (re-measured on refresh)
        const arrive = gsap.fromTo(
          zoomEl,
          {
            scale: () => fitP() * 0.82,
            x: () => -stage.clientWidth * 0.05,
            y: () => yP() + 140,
            autoAlpha: 0,
          },
          {
            scale: fitP,
            x: () => -stage.clientWidth * 0.05,
            y: yP,
            autoAlpha: 1,
            duration: 0.7,
            ease: "power3.out",
          },
        );
        tl.add(arrive, 0).fromTo(lap, { rotationY: -38, rotationX: -22 }, { rotationY: -12, rotationX: -6, duration: 0.8 }, 0);
        // each phase replaces the last one in the same window; the camera drifts a little between phases
        panels.forEach((p, k) => {
          tl.fromTo(p, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3 }, k ? S(k) : 0.45);
          if (k < 7) tl.to(p, { autoAlpha: 0, y: -14, duration: 0.22, ease: "power2.in" }, S(k + 1) - 0.22);
          if (k)
            tl.to(
              lap,
              {
                rotationY: k % 2 ? -6 : -12,
                rotationX: k % 2 ? -4 : -7,
                duration: 1.1,
                ease: "sine.inOut",
              },
              S(k) - 0.2,
            );
        });
        const st = { autoAlpha: 0, y: 14 };
        const en = (o: gsap.TweenVars = {}) => ({
          autoAlpha: 1,
          y: 0,
          duration: 0.25,
          ...o,
        });
        // 01 understand: research notes, then stories, then the version 1 checklist ticks
        tl.fromTo(P(0, ".col:nth-child(1) .card"), st, en({ stagger: 0.12 }), 0.6)
          .fromTo(P(0, ".story"), st, en({ stagger: 0.14 }), 0.95)
          .fromTo(P(0, ".scope"), st, en(), 1.15)
          .fromTo(
            P(0, ".dod .ck i"),
            { scale: 0, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 0.12,
              stagger: 0.08,
              ease: "back.out(2)",
            },
            1.3,
          );
        // 02 design: wireframes become real screens, a review comment is resolved
        tl.fromTo(P(1, ".hifi"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "none" }, S(1) + 0.3)
          .fromTo(P(1, ".comps"), { autoAlpha: 0, x: 20 }, { autoAlpha: 1, x: 0, duration: 0.25 }, S(1) + 0.15)
          .fromTo(P(1, ".wire"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: "none" }, S(1) + 0.3)
          .fromTo(
            P(1, ".pin"),
            { autoAlpha: 0, scale: 0.8, y: 10 },
            { autoAlpha: 1, scale: 1, y: 0, duration: 0.2, ease: "back.out(2)" },
            S(1) + 0.68,
          );
        // 03 data: tables appear, relations draw, encrypted fields are flagged
        tl.fromTo(
          P(2, ".tbl"),
          { autoAlpha: 0, y: 16, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, stagger: 0.1 },
          S(2) + 0.05,
        )
          .fromTo(
            P(2, "path"),
            { strokeDasharray: 400, strokeDashoffset: 400 },
            { strokeDashoffset: 0, duration: 0.3, stagger: 0.08, ease: "none" },
            S(2) + 0.4,
          )
          .fromTo(P(2, "text"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, stagger: 0.08 }, S(2) + 0.6)
          .fromTo(
            P(2, ".enc-b"),
            { autoAlpha: 0, scale: 0.6 },
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.15,
              stagger: 0.08,
              ease: "back.out(2)",
            },
            S(2) + 0.65,
          );
        // 04 api: the controller is written line by line, then the server answers
        tl.fromTo(
          P(3, ".ln"),
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.06,
            stagger: 0.045,
            ease: "none",
          },
          S(3) + 0.1,
        ).fromTo(P(3, ".term"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, S(3) + 0.75);
        // 05 secure: permissions are set cell by cell, the cards slide in, the audit log fills
        tl.fromTo(
          P(4, "td i"),
          { autoAlpha: 0, scale: 0.5 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.08,
            stagger: 0.025,
            ease: "back.out(2)",
          },
          S(4) + 0.1,
        )
          .fromTo(
            P(4, ".scard"),
            { autoAlpha: 0, x: 24 },
            { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.15 },
            S(4) + 0.3,
          )
          .fromTo(P(4, ".audit"), st, en(), S(4) + 0.65);
        // 06 test: each check turns green, coverage and the count climb
        const cov = { v: 0 };
        const pass = { v: 0 };
        const covEl = q("#pCov")[0] as HTMLElement;
        const passEl = q("#pPass")[0] as HTMLElement;
        tl.fromTo(
          P(5, ".okk"),
          { autoAlpha: 0, scale: 0.4 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.08,
            stagger: 0.09,
            ease: "back.out(2)",
          },
          S(5) + 0.15,
        )
          .fromTo(
            P(5, ".sp"),
            { autoAlpha: 1, rotation: 0 },
            { autoAlpha: 0, rotation: 540, duration: 0.08, stagger: 0.09 },
            S(5) + 0.1,
          )
          .fromTo(
            P(5, ".rv"),
            { strokeDashoffset: 100 },
            { strokeDashoffset: 8, duration: 0.7, ease: "power1.out" },
            S(5) + 0.15,
          )
          .fromTo(
            cov,
            { v: 0 },
            {
              v: 92,
              duration: 0.7,
              ease: "power1.out",
              onUpdate: () => void (covEl.textContent = `${Math.round(cov.v)}%`),
            },
            S(5) + 0.15,
          )
          .fromTo(
            pass,
            { v: 0 },
            {
              v: 148,
              duration: 0.7,
              ease: "power1.out",
              onUpdate: () => void (passEl.textContent = String(Math.round(pass.v))),
            },
            S(5) + 0.15,
          );
        // 07 ship: the pipeline runs stage by stage, then the app is live
        const nodes = P(6, ".node2 u");
        const links = P(6, ".link2 u");
        nodes.forEach((n, i) => {
          tl.fromTo(n, { scale: 0 }, { scale: 1, duration: 0.08, ease: "back.out(2)" }, S(6) + 0.1 + i * 0.11);
          if (links[i])
            tl.fromTo(links[i], { scaleX: 0 }, { scaleX: 1, duration: 0.09, ease: "none" }, S(6) + 0.15 + i * 0.11);
        });
        tl.fromTo(P(6, ".ship-row > *"), st, en({ stagger: 0.12 }), S(6) + 0.5).fromTo(
          P(6, ".live"),
          { autoAlpha: 0, y: 14, scale: 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: "back.out(1.6)" },
          S(6) + 0.65,
        );
        // 08 run: numbers come in, the live product slides in, feedback becomes the next story
        const users = { v: 0 };
        const usersEl = q("#pUsers")[0] as HTMLElement;
        tl.fromTo(P(7, ".kpi2"), st, en({ stagger: 0.08 }), S(7) + 0.1)
          .fromTo(
            users,
            { v: 0 },
            {
              v: 248,
              duration: 0.6,
              ease: "power1.out",
              onUpdate: () => void (usersEl.textContent = String(Math.round(users.v))),
            },
            S(7) + 0.1,
          )
          .fromTo(
            P(7, ".sl"),
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.5, ease: "none" },
            S(7) + 0.25,
          )
          .fromTo(
            live,
            { autoAlpha: 0, y: 160, rotationY: -18, rotation: 3 },
            {
              autoAlpha: 1,
              y: 0,
              rotationY: 0,
              rotation: -1.5,
              duration: 0.5,
              ease: "power3.out",
            },
            S(7) + 0.2,
          )
          .fromTo(
            live.querySelector(".newrow"),
            { backgroundColor: "rgba(242,153,74,0)" },
            {
              backgroundColor: "rgba(242,153,74,.22)",
              duration: 0.15,
              yoyo: true,
              repeat: 1,
            },
            S(7) + 0.7,
          )
          .fromTo(
            live.querySelector(".d-line"),
            { strokeDasharray: 1500, strokeDashoffset: 1500 },
            { strokeDashoffset: 0, duration: 0.4, ease: "none" },
            S(7) + 0.35,
          )
          .from(
            live.querySelectorAll(".d-bars u,.d-stack u"),
            {
              scaleX: 0, // they grow from the left: transform-origin is set in the CSS, not here
              duration: 0.35,
              stagger: 0.01,
              ease: "power2.out",
            },
            S(7) + 0.3,
          )
          .from(live.querySelectorAll(".d-kpi div"), { y: 8, autoAlpha: 0, duration: 0.25, stagger: 0.03 }, S(7) + 0.25)
          .fromTo(P(7, ".fb > *"), st, en({ stagger: 0.15 }), S(7) + 0.7)
          .to({}, { duration: 0.01 }, END);

        if (reduced) {
          // no scroll scene: the laptop sits still and the list steps through the phases
          tl.time(jumpTime(0));
          jump.current = (k) => void tl.time(jumpTime(steps[k].phases[0]));
          return;
        }

        tl.time(0);
        setPhase(0, 0);
        const trig = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          animation: tl,
          scrub: 1,
          // scrub only follows scroll *changes*, and the first refresh resets to 0: when the trigger is
          // measured, finish any scrub in flight and jump to where the page is (a reload restores the scroll)
          onRefresh: (self) => {
            self.getTween()?.progress(1);
            tl.progress(self.progress);
            // only the arrival depends on the stage size: re-measure that one tween, not all of them
            room();
            arrive.invalidate().render(arrive.totalTime(), true, true);
            follow(); // ScrollTrigger may have moved the timeline silently, without onUpdate
          },
        });
        // the list on the left is also a way in: scroll to the moment the step's first screen is complete
        jump.current = (k) => {
          const y = trig.start + (jumpTime(steps[k].phases[0]) / tl.duration()) * (trig.end - trig.start);
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { duration: 1.4 });
          else window.scrollTo({ top: y });
        };
      });

      // The scene is twenty screens down the page. Set it up in idle time after load, one panel at
      // a time (each must be laid out once to be animated), or at once if the page comes near it.
      const idleCall = (fn: () => void) =>
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(fn, { timeout: 2000 })
          : window.setTimeout(fn, 60);
      const cancelIdle = (id: number) =>
        typeof window.cancelIdleCallback === "function" ? window.cancelIdleCallback(id) : clearTimeout(id);
      const queue: Element[] = [...panels, live];
      let done = false;
      let idle = 0;
      const finish = () => {
        if (done) return;
        done = true;
        cancelIdle(idle);
        near.disconnect();
        setup();
      };
      const step = () => {
        const box = queue.shift();
        if (!box) return finish();
        warm(box);
        idle = idleCall(step);
      };
      const near = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && finish(), {
        rootMargin: "150% 0px",
      });
      near.observe(section);
      const begin = () => void (idle = idleCall(step));
      if (document.readyState === "complete") begin();
      else window.addEventListener("load", begin, { once: true });
      return () => {
        done = true;
        cancelIdle(idle);
        near.disconnect();
        window.removeEventListener("load", begin);
      };
    },
    { scope: root },
  );

  return (
    <div className="proc-pin" ref={root}>
      <div className="proc-side">
        <p className="depth eyebrow">
          <span aria-hidden="true" />
          How I build · idea → live
        </p>
        <h2 className="display" id="build-title">
          From an idea to a live app.
        </h2>
        <p className="proc-lede">
          Follow one example project, a web platform with live dashboards for an operations team, through every step I
          take on real work.
        </p>
        <PhaseList current={stepOf(cur)} onPick={(k) => jump.current(k)} />
      </div>

      <div className="proc-stage" aria-hidden="true" data-cursor-off>
        <Laptop zoomRef={zoomRef} laptopRef={laptopRef}>
          <div className="menubar">
            <b>AK</b>
            <span>{phases[cur].tool}</span>
            <span>client project</span>
            <span className="sp" />
            <LocalTime timeZone={site.timeZone} />
          </div>
          <div className="pwin">
            <header>
              <i />
              <i />
              <i />
              <span>{phases[cur].title}</span>
            </header>
            <Board />
            <Design />
            <DataModel />
            <Code />
            <Security />
            <Tests />
            <Ship />
            <Run />
          </div>
        </Laptop>
        <div className="liveweb" id="pPhone">
          <div className="lw-bar">
            <i />
            <i />
            <i />
            <span>https://ops.client-domain.com/overview</span>
            <b>● Live</b>
          </div>
          <div className="lw-body">
            <Dashboard size="live" />
          </div>
        </div>
      </div>
    </div>
  );
}
