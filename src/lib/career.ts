import { CAREER_KEYS } from "@/data/career";

/** The calendar year shown at a point of the career timeline: linear between keys, clamped at both ends. */
export function yearAt(t: number): number {
  const first = CAREER_KEYS[0];
  const last = CAREER_KEYS[CAREER_KEYS.length - 1];
  if (t <= first[0]) return first[1];
  for (let i = 1; i < CAREER_KEYS.length; i++) {
    const [t1, y1] = CAREER_KEYS[i];
    if (t <= t1) {
      const [t0, y0] = CAREER_KEYS[i - 1];
      return y0 + ((t - t0) / (t1 - t0)) * (y1 - y0);
    }
  }
  return last[1];
}
