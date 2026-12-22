import type { CSSProperties } from "react";
import { chapters } from "@/data/career";

export const T0 = 2016;
export const T1 = 2027;
/** Position of a calendar year along the bar, in percent. */
export const timePos = (year: number) => ((year - T0) / (T1 - T0)) * 100;

/** Each chapter drawn at its real length, so nine years at Octan look like nine years. */
export function TimeBar() {
  return (
    <div className="tline" aria-hidden="true">
      <div className="trk" />
      {[2016, 2018, 2020, 2022, 2024].map((y) => (
        <span className="tick" key={y} style={{ left: `${timePos(y)}%` }}>
          {y}
        </span>
      ))}
      {chapters.map((c, i) => {
        const right = i > 0;
        return (
          <span key={c.id}>
            <i
              className="seg"
              style={{ left: `${timePos(c.start)}%`, width: `${timePos(c.end) - timePos(c.start)}%`, "--c": c.color } as CSSProperties}
            />
            <span
              className={`lab${right ? " r" : ""}`}
              style={{ left: `${right ? timePos(c.end) : timePos(c.start)}%`, top: i === 2 ? "-8px" : undefined, "--c": c.color } as CSSProperties}
            >
              {c.label}
            </span>
          </span>
        );
      })}
      <b className="ph" />
    </div>
  );
}
