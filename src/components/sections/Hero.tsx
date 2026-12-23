import type { CSSProperties } from "react";
import { GlyphPortrait } from "@/components/animations/GlyphPortrait";
import { HeroPrompt } from "@/components/hero/HeroPrompt";
import { RollLabel } from "@/components/ui/RollLabel";
import { site } from "@/data/site";

const nameLines = ["Arsene", "Karema"];

export function Hero() {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <GlyphPortrait src="/images/arsene-portrait.webp" label={`Portrait of ${site.name} drawn in code characters`} />
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-intro">
            <span className="hero-dot" aria-hidden="true" />
            Senior Full Stack Engineer in Kigali, open to remote
          </p>
          <h1 className="hero-name" aria-label={site.name}>
            {nameLines.map((word, wi) => (
              <span className="name-line" aria-hidden="true" key={word}>
                {[...word].map((char, ci) => (
                  <span className="ch" key={ci} style={{ "--d": wi * 4 + ci } as CSSProperties}>
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero-lede">
            I build <strong>fintech and enterprise systems</strong>, from the database to the interface, for financial
            institutions and public-sector clients. Building software since 2016, now at ADFinance.
          </p>
          <div className="hero-actions">
            <a className="btn" href="#contact" data-magnetic>
              <RollLabel label="Start a conversation" arrow />
            </a>
            <a className="btn btn-ghost" href="#work">
              <RollLabel label="See the work" />
            </a>
          </div>
        </div>
      </div>
      <HeroPrompt />
    </section>
  );
}
