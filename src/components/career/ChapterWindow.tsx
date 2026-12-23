import type { CSSProperties } from "react";
import { OCTAN_PROJECTS_SHOWN, type Chapter } from "@/data/career";

const TILE = ["#2f5d50", "#f2994a", "#93abff", "#c9b98f", "#6fd0b8"];
const JOBS = [
  { m: "Ju", c: "#6fd0b8", name: "Jukar", text: "For a non-profit keeping children in school" },
  { m: "Pf", c: "#f3e6c6", name: "Personal Finance Assistant", text: "A private budgeting app, a personal project" },
  { m: "Gl", c: "#93abff", name: "Glowell", text: "An online shop" },
];

function Body({ chapter }: { chapter: Chapter }) {
  switch (chapter.id) {
    case "octan":
      return (
        <>
          <p className="eyebrow">{chapter.years} · nine years</p>
          <h3>{chapter.name}</h3>
          <p className="role">{chapter.role}</p>
          <div className="yrs" aria-hidden="true">
            <b className="yr">2016</b>
            <div className="cal">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} data-y={2016 + i}>
                  ’{16 + i}
                </i>
              ))}
            </div>
          </div>
          <div className="shots" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <i key={i} style={{ "--c": TILE[(i * 3) % 5] } as CSSProperties} />
            ))}
          </div>
          <p>
            <b className="cnt">20+</b> web apps and online shops for clients in Europe and Africa, {OCTAN_PROJECTS_SHOWN} of them in the
            project index. {chapter.summary}
          </p>
        </>
      );
    case "freelance":
      return (
        <>
          <p className="eyebrow">{chapter.years} · remote</p>
          <h3>{chapter.name}</h3>
          <p className="role">{chapter.role}</p>
          <ul className="jobs">
            {JOBS.map((job) => (
              <li key={job.name} data-m={job.m} style={{ "--c": job.c } as CSSProperties}>
                <div>
                  <b>{job.name}</b>
                  <span>{job.text}</span>
                </div>
                <em>Shipped</em>
              </li>
            ))}
          </ul>
          <p>{chapter.summary}</p>
        </>
      );
    case "adfinance":
      return (
        <>
          <p className="eyebrow">{chapter.years} · fintech</p>
          <h3>{chapter.name}</h3>
          <p className="role">{chapter.role}</p>
          <div className="fin">
            <div className="kpi">
              <b>Security</b>
              <span>encryption and access control</span>
            </div>
            <svg viewBox="0 0 300 70" aria-hidden="true">
              <defs>
                <linearGradient id="finFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f2994a" stopOpacity=".35" />
                  <stop offset="1" stopColor="#f2994a" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="area" d="M0 60 C40 57 60 62 90 50 S150 34 180 38 S240 16 300 8 V70 H0Z" />
              <path className="line" pathLength={1} d="M0 60 C40 57 60 62 90 50 S150 34 180 38 S240 16 300 8" />
            </svg>
          </div>
          <div className="sec">
            <span>Secure REST APIs</span>
            <span>Keycloak roles</span>
            <span>Encryption</span>
            <span>Docker → AWS</span>
          </div>
          <p>{chapter.summary}</p>
        </>
      );
  }
}

/** One career chapter as an app window on the laptop's screen. */
export function ChapterWindow({ chapter, order }: { chapter: Chapter; order: number }) {
  return (
    <article
      className="win"
      data-chapter={chapter.id}
      tabIndex={-1}
      aria-label={`${chapter.name}, ${chapter.years}`}
      style={{ zIndex: 2 + order }}
    >
      <header className="tb" aria-hidden="true">
        <i />
        <i />
        <i />
        {chapter.title}
        {chapter.id === "adfinance" && <span className="tag">Now</span>}
      </header>
      <div className="wb">
        <Body chapter={chapter} />
      </div>
    </article>
  );
}
