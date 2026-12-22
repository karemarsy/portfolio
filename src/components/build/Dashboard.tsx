import { dashboard } from "@/data/process";

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (n: number, max: number) => `${Math.round((n / max) * 100)}%`;

/** The monthly line, scaled so the lowest month sits at y 83.5 and the highest at y 24.5. */
function monthlyPoints(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = 300 / (values.length - 1);
  return values.map(
    (v, i) =>
      `${(i * step).toFixed(1)} ${(83.5 - ((v - min) / (max - min)) * 59).toFixed(1)}`,
  );
}

// Weekly requests and closed jobs, and team workload: decoration around the real figures above.
const REQUESTS =
  "M0.0 64.3 L37.5 70.5 L75.0 51.3 L112.5 60.7 L150.0 40.6 L187.5 46.4 L225.0 33.9 L262.5 37.9 L300.0 26.3";
const CLOSED =
  "M0.0 74.1 L37.5 69.2 L75.0 59.8 L112.5 56.2 L150.0 51.8 L187.5 47.7 L225.0 40.1 L262.5 37.5 L300.0 30.3";
const TEAMS: [string, number, number][] = [
  ["Team A", 62, 88],
  ["Team B", 48, 74],
  ["Team C", 71, 60],
  ["Team D", 35, 52],
  ["Team E", 44, 41],
  ["Team F", 22, 30],
];
const MONTHS = ["Jan", "Mar", "May", "Jul", "Sep"];

function Bars({
  rows,
  accent,
}: {
  rows: [string, number][];
  accent?: boolean;
}) {
  const max = Math.max(...rows.map(([, n]) => n));
  return (
    <div className="d-bars">
      {rows.map(([name, n]) => (
        <p key={name}>
          <span>{name}</span>
          <i>
            <u
              className={accent ? "b" : undefined}
              style={{ width: pct(n, max) }}
            />
          </i>
          <b>{fmt(n)}</b>
        </p>
      ))}
    </div>
  );
}

/**
 * A dense statistics dashboard for the made-up operations platform. Sizes are in em, so the
 * container sets the scale: tiny inside the design frame, larger in the live browser window.
 */
export function Dashboard({ size = "frame" }: { size?: "frame" | "live" }) {
  const { kpis, regions, types, onTime, monthly, status, summary } = dashboard;
  const line = monthlyPoints(monthly);
  const path = `M${line.join(" L")}`;
  return (
    <div className="dash" data-size={size}>
      <aside>
        <b>◆ Ops</b>
        {[
          "Dashboard",
          "Jobs",
          "Teams",
          "Customers",
          "Regions",
          "Reports",
          "Settings",
        ].map((n, i) => (
          <i key={n} className={i === 0 ? "on" : undefined}>
            {n}
          </i>
        ))}
        <span className="d-me">
          <u />
          Ops manager
        </span>
      </aside>
      <main>
        <div className="d-top">
          <span>Dashboard</span>
          <em className="d-btn">Report</em>
          <em className="d-btn">Export</em>
        </div>
        <div className="d-tabs">
          {[
            "Statistics",
            "Jobs",
            "Teams",
            "Regions",
            "Service levels",
            "Customers",
            "More (2)",
          ].map((n, i) => (
            <i key={n} className={i === 0 ? "on" : undefined}>
              {n}
            </i>
          ))}
        </div>
        <div className="d-filt">
          <em>Period: 2026 ▾</em>
          <em>Region: all ▾</em>
          <em>Team ▾</em>
          <em>Priority ▾</em>
          <em>Job type ▾</em>
          <b>Reset</b>
          <small>Updated 2 min ago</small>
        </div>
        <div className="d-kpi">
          {kpis.map((k) => {
            const [main, out] = k.value.split("/");
            return (
              <div key={k.label} className={k.tone}>
                <b>
                  {main}
                  {out ? <i>/{out}</i> : null}
                </b>
                <small>{k.label}</small>
              </div>
            );
          })}
        </div>
        <div className="d-r3">
          <div className="d-card">
            <small>Jobs by region</small>
            <Bars rows={regions} />
          </div>
          <div className="d-card">
            <small>Jobs by type</small>
            <Bars rows={types} accent />
          </div>
          <div className="d-card d-donut">
            <small>Closed on time</small>
            <div
              className="d-ring"
              style={{ "--v": onTime } as React.CSSProperties}
            >
              <b>{onTime}%</b>
              <span>on time</span>
            </div>
            <p>
              <i className="g" />
              On time {onTime}%
            </p>
            <p>
              <i className="r" />
              Late {100 - onTime}%
            </p>
          </div>
        </div>
        <div className="d-r2">
          <div className="d-card">
            <small>Monthly jobs · Jan to Sep 2026</small>
            <div className="d-plot">
              <svg viewBox="0 0 300 100" preserveAspectRatio="none">
                <path className="d-grid" d="M0 20H300M0 50H300M0 80H300" />
                <path className="d-area" d={`${path} V100 H0Z`} />
                <path className="d-line" d={path} />
              </svg>
              <b className="d-tag" style={{ left: 0, top: "58%" }}>
                {fmt(monthly[0])}
              </b>
              <b className="d-tag" style={{ right: 0, top: 0 }}>
                {fmt(monthly[monthly.length - 1])}
              </b>
            </div>
            <div className="d-x">
              {MONTHS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
          <div className="d-card">
            <small>New requests and closed jobs per week</small>
            <div className="d-plot">
              <svg viewBox="0 0 300 100" preserveAspectRatio="none">
                <path className="d-grid" d="M0 20H300M0 50H300M0 80H300" />
                <path className="d-l2" d={REQUESTS} />
                <path className="d-l3" d={CLOSED} />
              </svg>
            </div>
            <div className="d-x">
              {MONTHS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            <p className="d-leg">
              <i className="o" />
              Requests <i className="g" />
              Closed
            </p>
          </div>
        </div>
        <div className="d-r3">
          <div className="d-card d-list">
            <small>Needs attention</small>
            <p className="newrow">
              <span>JB-1047 · North</span>
              <em className="new">New</em>
            </p>
            <p>
              <span>JB-1042 · Site 14</span>
              <em className="late">Late</em>
            </p>
            <p>
              <span>JB-1039 · Site 3</span>
              <em>On time</em>
            </p>
          </div>
          <div className="d-card">
            <small>Team workload · open vs done</small>
            <div className="d-bars d-pair">
              {TEAMS.map(([t, open, done]) => (
                <p key={t}>
                  <span>{t}</span>
                  <i>
                    <u style={{ width: `${open}%` }} />
                    <u className="b" style={{ width: `${done}%` }} />
                  </i>
                </p>
              ))}
            </div>
          </div>
          <div className="d-card">
            <small>Job status</small>
            <div className="d-stack">
              <u style={{ width: `${status.done}%` }} />
              <u className="p" style={{ width: `${status.progress}%` }} />
              <u className="r" style={{ width: `${status.late}%` }} />
            </div>
            <p className="d-leg">
              <i className="g" />
              Done {status.done}% <i className="o" />
              In progress {status.progress}% <i className="r" />
              Late {status.late}%
            </p>
            <p className="d-note">Done 14,925 · in progress 2,764 · late 737</p>
          </div>
        </div>
        <p className="d-sum">{summary}</p>
      </main>
    </div>
  );
}
