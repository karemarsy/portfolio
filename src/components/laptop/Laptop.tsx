import type { CSSProperties, ReactNode, Ref } from "react";

/** Key widths (in key units) for the six keyboard rows, function row first. */
const KEY_ROWS = [
  [1.5, ...Array(12).fill(1), 1],
  [...Array(13).fill(1), 1.6],
  [1.6, ...Array(13).fill(1)],
  [1.9, ...Array(11).fill(1), 1.9],
  [2.5, ...Array(10).fill(1), 2.5],
  [1, 1, 1, 1.3, 5.6, 1.3, 1, 1, 1, 1],
];

type Props = {
  /** Screen content: menu bar, windows, dock… */
  children: ReactNode;
  /** Letters on the back of the lid. */
  logo?: string;
  className?: string;
  zoomRef?: Ref<HTMLDivElement>;
  laptopRef?: Ref<HTMLDivElement>;
  lidRef?: Ref<HTMLDivElement>;
  screenRef?: Ref<HTMLDivElement>;
};

/**
 * A laptop drawn with CSS 3D: lid and base share one footprint and both have thickness, so it reads
 * as a laptop from any angle. Animate scale/x/y on `.lap-zoom` (2D) and rotations on `.laptop`:
 * GSAP's scale on a preserve-3d element does not scale depth.
 */
export function Laptop({ children, logo = "AK", className, zoomRef, laptopRef, lidRef, screenRef }: Props) {
  return (
    <div className={`lap-zoom ${className ?? ""}`} ref={zoomRef}>
      <div className="laptop" ref={laptopRef}>
        <div className="lid" ref={lidRef}>
          <div className="lid-edge" aria-hidden="true" />
          <div className="lid-side l" aria-hidden="true" />
          <div className="lid-side r" aria-hidden="true" />
          <div className="lid-back" aria-hidden="true">
            <b>{logo}</b>
          </div>
          <div className="lid-front">
            <div className="lscreen" ref={screenRef}>
              {children}
              <div className="glare" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="base" aria-hidden="true">
          <div className="b-shadow" />
          <div className="b-front" />
          <div className="b-side l" />
          <div className="b-side r" />
          <div className="hinge" />
          <div className="spk l" />
          <div className="spk r" />
          <div className="keys">
            {KEY_ROWS.map((row, r) => (
              <div key={r}>
                {row.map((u, k) => (
                  <i key={k} style={{ "--u": u } as CSSProperties} />
                ))}
              </div>
            ))}
          </div>
          <div className="pad" />
          <div className="lip" />
        </div>
      </div>
    </div>
  );
}
