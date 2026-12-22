"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BUILD_OPTIONS, WHEN_OPTIONS, WHO_OPTIONS, briefMailto, buildBrief, type BriefSelection } from "@/lib/brief";
import { useReducedMotion } from "@/lib/motion/reduced";

const EMPTY = "> pick what fits, the brief writes itself";
const READY = "ready to talk ✓";

/** Colours the keys and the ready line of the (possibly half-typed) brief. */
function paint(text: string): ReactNode[] {
  return text.split("\n").flatMap((line, i) => {
    const m = /^(> )(\w+)(:)(.*)$/.exec(line);
    const rest = m ? m[4] : line;
    const at = rest.indexOf(READY);
    const tail = at >= 0 ? [rest.slice(0, at), <i key="r">{READY}</i>, rest.slice(at + READY.length)] : [rest];
    return [
      i ? "\n" : "",
      <span key={i}>
        {m ? (
          <>
            {m[1]}
            <b>{m[2]}</b>
            {m[3]}
          </>
        ) : null}
        {tail}
      </span>,
    ];
  });
}

type ChipsProps = { legend: string; options: string[]; isOn: (o: string) => boolean; onToggle: (o: string) => void };

function Chips({ legend, options, isOn, onToggle }: ChipsProps) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="chips">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={isOn(o)} onClick={() => onToggle(o)}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Plan a project in three questions: the answers type themselves out as a short brief, and the
 * Send link opens an email with the brief already written. Nothing is sent from the page.
 */
export function ProjectPlanner({ email }: { email: string }) {
  const reduced = useReducedMotion();
  const [sel, setSel] = useState<BriefSelection>({ build: [] });
  const lines = buildBrief(sel);
  const full = lines.length ? lines.join("\n") : EMPTY;
  const ready = lines.length === 4;
  const mailto = briefMailto(sel, email);

  // type only what's new: keep the part already on screen that the new brief starts with
  const [typed, setTyped] = useState(full);
  const shownRef = useRef(full);
  useEffect(() => {
    if (reduced) return;
    const prev = shownRef.current;
    let n = full.startsWith(prev) ? prev.length : 0;
    const id = setInterval(() => {
      n = Math.min(full.length, n + 2);
      shownRef.current = full.slice(0, n);
      setTyped(shownRef.current);
      if (n >= full.length) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [full, reduced]);
  const shown = reduced ? full : full.startsWith(typed) ? typed : "";

  const toggleBuild = (o: string) =>
    setSel((s) => ({ ...s, build: s.build.includes(o) ? s.build.filter((b) => b !== o) : [...s.build, o] }));
  const pickOne = (key: "when" | "who") => (o: string) =>
    setSel((s) => ({ ...s, [key]: s[key] === o ? undefined : o }));
  const typing = shown.length < full.length;

  return (
    <form className="ct-brief" aria-labelledby="briefTitle" onSubmit={(e) => e.preventDefault()}>
      <header>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <span id="briefTitle">Plan a project with me</span>
      </header>
      <div className="ct-body">
        <Chips
          legend="What are we building?"
          options={BUILD_OPTIONS}
          isOn={(o) => sel.build.includes(o)}
          onToggle={toggleBuild}
        />
        <Chips legend="When?" options={WHEN_OPTIONS} isOn={(o) => sel.when === o} onToggle={pickOne("when")} />
        <Chips legend="You are" options={WHO_OPTIONS} isOn={(o) => sel.who === o} onToggle={pickOne("who")} />
        <pre className="ct-out" id="ctOut" aria-live="polite">
          {/* the typing is for the eye; screen readers get the finished brief once */}
          <span aria-hidden="true">
            {paint(shown)}
            {typing || !ready ? <span className="cur" /> : null}
          </span>
          <span className="sr-only">{full}</span>
        </pre>
        <a className="btn ct-send" id="ctSend" href={mailto ?? undefined} aria-disabled={mailto ? undefined : "true"}>
          Send this brief <span aria-hidden="true">→</span>
        </a>
      </div>
    </form>
  );
}
