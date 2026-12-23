"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/motion/reduced";

gsap.registerPlugin(ScrollTrigger);

const CHARS = "{}<>/=;()[]+*#$&01".split("");
const MIST = ["#e9ecea", "#8f979e"];
const ACCENT = ["#f2994a", "#f3c08f"];

type Particle = {
  tx: number; // home
  ty: number;
  sx: number; // where it flies in from
  sy: number;
  d: number; // delay, as a share of the scroll
  ox: number; // offset from home (cursor push, click)
  oy: number;
  vx: number;
  vy: number;
  c: string;
  col: string;
};

/**
 * "Let's build the whole thing." drawn in code characters. The real heading is sampled into
 * particles that fly in as the section arrives, step out of the cursor's way and spring back,
 * and break apart on a click before they rebuild. The h2 stays in the DOM (transparent while the
 * canvas is live), so it is still the heading for everyone. Reduced motion: the plain heading.
 */
export function CodeHeadline() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current!;
    const heading = headingRef.current!;
    const cv = canvasRef.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let pts: Particle[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;
    let fs = 10;
    let mx = -9999;
    let my = -9999;
    let prog = 0;
    let visible = false;
    let raf = 0;

    function build() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = heading.clientWidth;
      H = heading.clientHeight + 10;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      const mobile = window.innerWidth < 760;
      const step = mobile ? 4 : 7;
      fs = mobile ? 6 : 10;
      // draw the real heading offscreen, one colour per line, and sample it
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const ox = off.getContext("2d", { willReadFrequently: true });
      if (!ox) return;
      const cs = getComputedStyle(heading);
      const size = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight) || size * 0.9;
      // sample the heading exactly as the page sets it: same face, weight and tracking
      ox.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      if ("letterSpacing" in ox && cs.letterSpacing !== "normal") ox.letterSpacing = cs.letterSpacing;
      ox.textBaseline = "alphabetic";
      ox.fillStyle = "#f00";
      ox.fillText("Let’s build", 0, lh * 0.82);
      ox.fillStyle = "#0f0";
      ox.fillText("the whole thing.", 0, lh * 1.82);
      const data = ox.getImageData(0, 0, W, H).data;
      pts = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          const i = (y * W + x) * 4;
          if (data[i + 3] < 140) continue;
          const palette = data[i + 1] > data[i] ? ACCENT : MIST;
          pts.push({
            tx: x,
            ty: y,
            sx: x + (Math.random() - 0.5) * 900,
            sy: y - 400 - Math.random() * 700,
            d: Math.random() * 0.45,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            c: CHARS[(Math.random() * CHARS.length) | 0],
            col: Math.random() < 0.8 ? palette[0] : palette[1],
          });
        }
      }
      stage.classList.add("is-live");
    }

    // the code characters use the site's monospace (IBM Plex Mono), resolved from its token
    const mono =
      getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "ui-monospace, monospace";
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    function frame() {
      raf = 0;
      if (!visible || !ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.font = `500 ${fs}px ${mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let col = "";
      for (const p of pts) {
        const k = ease(Math.min(1, Math.max(0, (prog - p.d) / 0.55)));
        // the cursor pushes them away, a spring brings them home
        const dx = p.tx + p.ox - mx;
        const dy = p.ty + p.oy - my;
        const dd = dx * dx + dy * dy;
        if (dd < 8100 && k > 0.9) {
          const dist = Math.sqrt(dd) || 1;
          const f = (90 - dist) / 90;
          p.vx += (dx / dist) * f * 2.6;
          p.vy += (dy / dist) * f * 2.6;
        }
        p.vx = (p.vx - p.ox * 0.06) * 0.84;
        p.vy = (p.vy - p.oy * 0.06) * 0.84;
        p.ox += p.vx;
        p.oy += p.vy;
        if (Math.random() < 0.004) p.c = CHARS[(Math.random() * CHARS.length) | 0]; // the code keeps changing a little
        const X = p.sx + (p.tx - p.sx) * k + p.ox;
        const Y = p.sy + (p.ty - p.sy) * k + p.oy;
        if (Y < -20 || Y > H + 20) continue;
        if (col !== p.col) ctx.fillStyle = col = p.col;
        ctx.globalAlpha = 0.25 + 0.75 * k;
        ctx.fillText(p.c, X, Y);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => {
      mx = my = -9999;
    };
    const onClick = (e: MouseEvent) => {
      // break it, and watch it rebuild
      const r = cv.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      for (const p of pts) {
        const dx = p.tx - cx;
        const dy = p.ty - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - dist / 700);
        p.vx += (dx / dist) * f * 38 + (Math.random() - 0.5) * 8;
        p.vy += (dy / dist) * f * 38 - Math.random() * 10;
      }
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("click", onClick);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(stage);

    const trigger = ScrollTrigger.create({
      trigger: stage,
      start: "top 95%",
      end: "top 35%",
      scrub: 0.6,
      onUpdate: (self) => void (prog = self.progress),
      onRefresh: (self) => void (prog = self.progress),
    });
    prog = trigger.progress;

    // Sampling the heading measures the page and reads pixels back: do it once the section is
    // about a screen away, not while the page is still starting up at the top.
    let built = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || built) return;
        built = true;
        near.disconnect();
        build();
        kick();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(stage);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive || !built) return;
      build();
      kick();
    });
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => built && build(), 200);
    };
    window.addEventListener("resize", onResize);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("click", onClick);
      io.disconnect();
      near.disconnect();
      trigger.kill();
      stage.classList.remove("is-live");
    };
  }, [reduced]);

  return (
    <div className="ct-stage" ref={stageRef}>
      <h2 className="ct-h" id="contact-title" ref={headingRef}>
        Let’s build <em>the whole thing.</em>
      </h2>
      {reduced ? null : (
        <>
          <canvas ref={canvasRef} aria-hidden="true" />
          <p className="ct-hint hover-only" aria-hidden="true">
            Move through the letters, or click to break them. They rebuild themselves.
          </p>
        </>
      )}
    </div>
  );
}
