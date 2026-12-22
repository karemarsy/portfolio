import { phases } from "@/data/process";

type Props = {
  /** Index of the active phase. */
  current: number;
  /** Called with a phase index when its button is pressed. */
  onPick: (k: number) => void;
};

/**
 * The eight phases, in order. This is the real text of the section (the laptop is decorative):
 * the active phase opens to show what happens in it, and each button jumps to its phase.
 */
export function PhaseList({ current, onPick }: Props) {
  return (
    <ol className="phases">
      {phases.map((p, k) => (
        <li key={p.key} className={k === current ? "on" : k < current ? "done" : undefined}>
          <button type="button" aria-current={k === current ? "step" : undefined} onClick={() => onPick(k)}>
            <span className="pn">{String(k + 1).padStart(2, "0")}</span>
            {p.label}
          </button>
          <div className="pd">
            <div>
              <p>{p.text}</p>
              <small>{p.tools}</small>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
