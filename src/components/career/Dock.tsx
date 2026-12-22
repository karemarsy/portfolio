import type { CSSProperties } from "react";
import { dockApps, TOOL_COLOR } from "@/data/career";

/** The sixteen tools as dock apps. CareerScene wires their hover, focus and click. */
export function Dock() {
  return (
    <div className="dock" role="group" aria-label="My tools. Choose one to see where I used it">
      {dockApps.map((app) => (
        <button
          key={app.id}
          type="button"
          className="dapp"
          aria-label={app.label}
          data-chapters={app.chapters.join(",")}
          style={{ "--tc": TOOL_COLOR[app.kind] } as CSSProperties}
        >
          {app.mono}
        </button>
      ))}
    </div>
  );
}
