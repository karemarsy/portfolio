/** The label the scroll marker shows: each scene sets it, the marker listens. */
type Listener = (label: string) => void;

let current = "";
const listeners = new Set<Listener>();

export function setMarkerLabel(label: string): void {
  if (label === current) return;
  current = label;
  listeners.forEach((fn) => fn(label));
}

export function subscribeMarker(fn: Listener): () => void {
  listeners.add(fn);
  if (current) fn(current);
  return () => {
    listeners.delete(fn);
  };
}
