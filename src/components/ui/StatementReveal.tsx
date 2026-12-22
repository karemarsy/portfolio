"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/motion/reduced";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  text: string;
  highlights: string[];
  className?: string;
};

/**
 * Paragraph whose words light up one by one as it scrolls through the viewport, driven by a
 * ScrollTrigger so it moves in step with Lenis. Reduced motion: every word lit.
 */
export function StatementReveal({ text, highlights, className }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const words = useMemo(() => {
    const marked = new Set(highlights);
    return text.split(" ").map((word) => ({
      word,
      highlight: marked.has(word.replace(/[^a-z]/gi, "").toLowerCase()),
    }));
  }, [text, highlights]);
  const [scrolled, setScrolled] = useState(0);
  const lit = reduced ? words.length : scrolled;

  useEffect(() => {
    if (reduced || !ref.current) return;
    const follow = (self: ScrollTrigger) => setScrolled(Math.round(self.progress * words.length));
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 82%",
      end: "bottom 52%",
      onUpdate: follow,
      onRefresh: follow,
    });
    return () => trigger.kill();
  }, [reduced, words.length]);

  return (
    <p ref={ref} className={className}>
      {words.map(({ word, highlight }, i) => (
        <span key={i}>
          <span className={`w${highlight ? " hl" : ""}${i < lit ? " on" : ""}`}>{word}</span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}
