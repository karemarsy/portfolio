import { steps } from "@/data/process";

type Props = {
  /** Index of the active step. */
  current: number;
  /** Called with a step index when its button is pressed. */
  onPick: (k: number) => void;
};

/**
 * The four steps, in order. This is the real text of the section (the laptop is decorative):
 * the active step opens to show what happens in it, and each button jumps to its step.
 */
export function PhaseList({ current, onPick }: Props) {
  return (
    <ol className="phases">
      {steps.map((s, k) => (
        <li key={s.marker} className={k === current ? "on" : k < current ? "done" : undefined}>
          <button type="button" aria-current={k === current ? "step" : undefined} onClick={() => onPick(k)}>
            <span className="pn">{String(k + 1).padStart(2, "0")}</span>
            {s.label}
          </button>
          <div className="pd">
            <div>
              <p>{s.text}</p>
              <small>{s.tools}</small>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
