"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** A job, shown as a column of time. `weight` sets how wide its column is. */
export type Era = { id: string; title: string; role: string; years: string; weight: number };
/** A tool, shown as a layer running through the jobs it was used in. */
export type Layer = {
  name: string;
  group: number;
  eras: string[];
  jobs: string[];
  projects: { id: string; title: string; meta: string; era: string }[];
};

type Props = {
  title: string;
  intro: string;
  eras: Era[];
  layers: Layer[];
  extras: string[];
  groups: string[];
};

type Focus = { kind: "tool" | "era"; id: string } | null;

/**
 * One muted colour per tool group, as "r, g, b". Soft enough to sit on basalt without fighting the orange
 * accent, which stays for the name of the layer in focus.
 */
const GROUP_RGB = ["127, 181, 168", "143, 163, 201", "169, 152, 196", "167, 182, 122", "196, 143, 158"];
const rgbOf = (group: number) => GROUP_RGB[group % GROUP_RGB.length];

/** "a", "a and b", "a, b and c" */
function list(items: string[]) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** "Apr 2016 to Mar 2025" → "2016–2025", "May 2026 to now" → "2026–now". */
const shortYears = (years: string) => years.replace(/[A-Z][a-z]{2} /g, "").replace(" to ", "–");

/** Runs of neighbouring eras, so a tool used in two jobs in a row draws one unbroken band. */
function runs(indexes: number[]) {
  const out: [number, number][] = [];
  for (const i of indexes) {
    const last = out.at(-1);
    if (last && last[1] === i - 1) last[1] = i;
    else out.push([i, i]);
  }
  return out;
}

/**
 * The stack as rock strata: jobs run left to right in time, and each tool is a layer through the jobs it was
 * used in. Thicker layers are tools that more work proves; the oldest sit at the bottom. Pointing at a layer (or
 * a job) shows the proof beside the chart; on phones it opens under the layer instead.
 */
export function StackStrata({ title, intro, eras, layers, extras, groups }: Props) {
  const [hover, setHover] = useState<Focus>(null);
  const [pinned, setPinned] = useState<Focus>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const focus = hover ?? pinned;

  const eraIndex = new Map(eras.map((era, i) => [era.id, i]));
  const usesOf = (layer: Layer) => layer.jobs.length + layer.projects.length;
  // Newest layers on top, like rock: sorted by the job a tool first appears in, then lighter above heavier.
  const sorted = [...layers].sort(
    (a, b) => eraIndex.get(b.eras[0])! - eraIndex.get(a.eras[0])! || usesOf(a) - usesOf(b),
  );
  const columns = eras.map((era) => `${era.weight.toFixed(2)}fr`).join(" ");
  // Phones have less room, so the long first job gives some of its width to the recent ones.
  const narrowColumns = eras.map((era) => `${Math.min(era.weight, 1.6).toFixed(2)}fr`).join(" ");
  const eraById = (id: string) => eras.find((era) => era.id === id)!;
  const projectCount = new Set(layers.flatMap((l) => l.projects.map((p) => p.id))).size;

  // Bands settle in, bottom layer first, the first time the chart scrolls into view.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    chart.classList.add("is-armed");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        chart.classList.add("is-in");
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(chart);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinned]);

  const bind = (kind: "tool" | "era", id: string) => {
    const isPinned = pinned?.kind === kind && pinned.id === id;
    return {
      "aria-pressed": isPinned,
      onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHover({ kind, id }),
      onPointerLeave: () => setHover(null),
      onFocus: () => setHover({ kind, id }),
      onBlur: () => setHover(null),
      onClick: () => setPinned(isPinned ? null : { kind, id }),
    };
  };

  const isLit = (layer: Layer) =>
    !focus || (focus.kind === "tool" ? focus.id === layer.name : layer.eras.includes(focus.id));

  const toolDetail = (layer: Layer) => {
    const first = eraById(layer.eras[0]);
    const last = eraById(layer.eras.at(-1)!);
    const span = shortYears(`${first.years.split(" to ")[0]} to ${last.years.split(" to ")[1] ?? "now"}`);
    return (
      <>
        <p className="st-kicker">
          <span className="st-dot" style={{ "--c": rgbOf(layer.group) } as React.CSSProperties} />
          {groups[layer.group]} · {span}
        </p>
        <h3 className="st-detail-title">{layer.name}</h3>
        {layer.jobs.length > 0 && (
          <div className="st-proof">
            <p className="st-proof-label">Jobs</p>
            <ul>
              {layer.jobs.map((id) => (
                <li key={id}>
                  <span>{eraById(id).title}</span>
                  <span className="st-meta">{shortYears(eraById(id).years)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {layer.projects.length > 0 && (
          <div className="st-proof">
            <p className="st-proof-label">Projects</p>
            <ul>
              {layer.projects.map((p) => (
                <li key={p.id}>
                  <span>{p.title}</span>
                  <span className="st-meta">{p.meta}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    );
  };

  const eraDetail = (era: Era) => {
    const tools = sorted.filter((l) => l.eras.includes(era.id)).reverse();
    const projects = layers
      .flatMap((l) => l.projects)
      .filter((p, i, all) => p.era === era.id && all.findIndex((q) => q.id === p.id) === i);
    return (
      <>
        <p className="st-kicker">
          {era.role} · {shortYears(era.years)}
        </p>
        <h3 className="st-detail-title">{era.title}</h3>
        <div className="st-proof">
          <p className="st-proof-label">{tools.length} tools</p>
          <p className="st-chips">
            {tools.map((t) => (
              <span key={t.name}>{t.name}</span>
            ))}
          </p>
        </div>
        {projects.length > 0 && (
          <div className="st-proof">
            <p className="st-proof-label">Projects</p>
            <p className="st-meta">{list(projects.map((p) => p.title))}</p>
          </div>
        )}
      </>
    );
  };

  const howTo = (
    <>
      <p className="st-kicker">How to read it</p>
      <p className="st-howto">
        Each layer is a tool. It runs through the jobs I used it in, it is thicker when more work proves it, and the
        oldest sit at the bottom, like rock. Point at a layer or a job to see the proof.
      </p>
      <p className="st-stats">
        <span>
          <b>{layers.length}</b> tools
        </span>
        <span>
          <b>{eras.length}</b> jobs
        </span>
        <span>
          <b>{projectCount}</b> projects
        </span>
      </p>
    </>
  );

  const focusedLayer = focus?.kind === "tool" ? layers.find((l) => l.name === focus.id) : undefined;
  const focusedEra = focus?.kind === "era" ? eraById(focus.id) : undefined;

  return (
    <div className="st grid grid-cols-12 items-start gap-y-10 wide:gap-x-7">
      <header className="col-span-full wide:col-span-7">
        <h2 id="stack-title" className="mb-[26px]">
          {title}
        </h2>
        <p className="max-w-[52ch] text-on-dark-muted">{intro}</p>
      </header>

      <div
        ref={chartRef}
        className={cn("st-chart order-2 col-span-full wide:order-none wide:col-span-8", focus && "has-focus")}
        style={{ "--cols": columns, "--cols-narrow": narrowColumns } as React.CSSProperties}
      >
        <div className="st-head">
          <span className="st-name st-axis-label">Tool</span>
          <div className="st-track">
            {eras.map((era) => (
              <button
                key={era.id}
                type="button"
                className={cn("st-era", focus?.kind === "era" && focus.id === era.id && "is-lit")}
                {...bind("era", era.id)}
              >
                <span className="st-era-title">{era.title}</span>
                <span className="st-era-years">{shortYears(era.years)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="st-body">
          {/* Job columns behind the layers. */}
          <div className="st-cols" aria-hidden="true">
            {eras.map((era) => (
              <span key={era.id} className={cn(focus?.kind === "era" && focus.id === era.id && "is-lit")} />
            ))}
          </div>
          <ul className="st-layers" aria-label="Tools, newest at the top">
            {sorted.map((layer, i) => {
              const uses = usesOf(layer);
              const indexes = layer.eras.map((id) => eraIndex.get(id)!);
              const open = pinned?.kind === "tool" && pinned.id === layer.name;
              return (
                <li key={layer.name} className={cn(open && "is-open")}>
                  <button
                    type="button"
                    className={cn("st-layer", focus && (isLit(layer) ? "is-lit" : "is-dim"))}
                    style={
                      {
                        // Group colour; more proof means a slightly thicker, stronger layer.
                        "--c": rgbOf(layer.group),
                        "--w": (Math.min(uses, 10) / 10).toFixed(2),
                        "--h": `${2 + Math.min(uses, 10) * 0.4}px`,
                        "--i": sorted.length - i,
                      } as React.CSSProperties
                    }
                    aria-label={`${layer.name}: used at ${list(layer.eras.map((id) => eraById(id).title))}, proven by ${uses} ${uses === 1 ? "job or project" : "jobs and projects"}`}
                    {...bind("tool", layer.name)}
                  >
                    <span className="st-name">
                      {layer.name}
                      <span className="st-count">{uses}</span>
                    </span>
                    <span className="st-track">
                      {runs(indexes).map(([a, b]) => (
                        <span key={a} className="st-band" style={{ gridColumn: `${a + 1} / ${b + 2}` }} />
                      ))}
                    </span>
                  </button>
                  {open && <div className="st-inline">{toolDetail(layer)}</div>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="st-foot">
          <p className="st-legend">
            {groups.map((name, i) => (
              <span key={name} className="st-key st-key-group" style={{ "--c": rgbOf(i) } as React.CSSProperties}>
                {name}
              </span>
            ))}
          </p>
          <p className="st-legend st-legend-weight">
            <span className="st-key st-key-thin">1 proof</span>
            <span className="st-key st-key-bold">10 proofs</span>
          </p>
          {extras.length > 0 && (
            <p className="st-extras">Also in my toolbox, not in a public project yet: {list(extras)}.</p>
          )}
        </div>
      </div>

      {/* Wide screens: the card follows whatever is in focus. Phones: tool proof opens under its layer, so the
          card above the chart only explains the chart or shows a job. */}
      <aside className="st-aside order-1 col-span-full wide:order-none wide:col-span-4">
        <div className="st-card st-card-wide" aria-live="polite">
          {focusedLayer ? toolDetail(focusedLayer) : focusedEra ? eraDetail(focusedEra) : howTo}
        </div>
        <div className="st-card st-card-narrow">{focusedEra ? eraDetail(focusedEra) : howTo}</div>
      </aside>
    </div>
  );
}
