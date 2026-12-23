"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { subscribeMarker } from "@/lib/motion/marker";
import { prefersReducedMotion } from "@/lib/motion/reduced";

const SECTIONS = ["work", "career", "experience", "about", "build", "contact"] as const;
type Section = (typeof SECTIONS)[number];

/** Labels for the plain sections; the career and process scenes report their own moments. */
const PLAIN: Partial<Record<Section, string>> = { work: "Work", experience: "Experience", about: "About", contact: "Contact" };
const isCareer = (label: string) => /^(Career|Window) · |^All of it$/.test(label);
const isProcess = (label: string) => label.startsWith("Process · ");

/**
 * A glowing thumb rides a thin track down the right edge and names where you are: the section, or
 * the moment of the scene you are in, with ▼/▲ for the direction you are scrolling. It glides
 * (it never jumps) and pings when the label changes. Wide screens only; decorative.
 */
export function ScrollMarker() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const fill = el.querySelector<HTMLElement>(".fill")!;
    const car = el.querySelector<HTMLElement>(".car")!;
    const read = el.querySelector<HTMLElement>(".read")!;
    const reduced = prefersReducedMotion();
    const scenes: { career: string; build: string } = { career: "Career · booting up", build: "Process · Understand" };
    const unsubscribe = subscribeMarker((label) => {
      if (isCareer(label)) scenes.career = label;
      else if (isProcess(label)) scenes.build = label;
    });

    let shownText = "";
    let lastY = window.scrollY;
    let dir = "▼";
    let eased = 0;

    function ping() {
      const ring = document.createElement("i");
      ring.className = "lift-ping";
      car.appendChild(ring);
      gsap.fromTo(
        ring,
        { scale: 1, opacity: 1 },
        { scale: 3.2, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: () => ring.remove() },
      );
      gsap.fromTo(read, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" });
    }

    const tick = () => {
      if (!el.getClientRects().length) return; // display: none below 1100px (offsetParent is always null when fixed)
      const secs = SECTIONS.map((id) => document.getElementById(id));
      const work = secs[0];
      if (!work) return;
      // Read every measurement first, then write: a write followed by a read forces a layout each frame.
      const y = window.scrollY;
      const vh = window.innerHeight;
      const start = work.offsetTop - vh * 0.5;
      const end = document.documentElement.scrollHeight - vh;
      const trackH = el.clientHeight;
      // the section whose top has passed the middle of the screen
      let k = 0;
      for (let i = 0; i < secs.length; i++) {
        const s = secs[i];
        if (s && s.getBoundingClientRect().top < vh * 0.5) k = i;
      }
      const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      el.classList.toggle("on", y > work.offsetTop - vh * 0.6);
      eased += (trackH * p - eased) * (reduced ? 1 : 0.12);
      fill.style.transform = `scaleY(${trackH ? eased / trackH : 0})`;
      car.style.transform = `translateY(${eased}px)`;
      read.style.transform = `translateY(${-p * 100}%) rotate(180deg)`;
      if (Math.abs(y - lastY) > 2) {
        dir = y > lastY ? "▼" : "▲";
        lastY = y;
      }
      const current: Section = SECTIONS[k];
      const label = current === "career" ? scenes.career : current === "build" ? scenes.build : PLAIN[current]!;
      const text = `${dir} ${label}`;
      if (text === shownText) return;
      const labelChanged = shownText !== "" && shownText.slice(2) !== label;
      shownText = text;
      read.replaceChildren(Object.assign(document.createElement("b"), { textContent: dir }), ` ${label}`);
      if (labelChanged && !reduced) ping();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      unsubscribe();
    };
  }, []);

  return (
    <div className="lift" id="lift" ref={ref} aria-hidden="true">
      <div className="track" />
      <div className="fill" />
      <div className="car">
        <span className="read" id="liftRead" />
      </div>
    </div>
  );
}
