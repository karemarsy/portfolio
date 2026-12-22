/** Character ramp from darkest to brightest, shared by every glyph canvas on the page. */
export const RAMP = [".", ":", "-", "=", "+", "<", ">", "/", "{", "}", "0", "1", "#", "@"] as const;

const GLYPH_FONT = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';

/**
 * Pre-renders every ramp glyph in one colour onto a sprite sheet, one cell per glyph,
 * so the animation loop can blit with drawImage instead of calling fillText per frame.
 */
export function buildGlyphSheet(rgb: string, cellW: number, cellH: number, dpr: number): HTMLCanvasElement | null {
  const gw = Math.ceil(cellW * dpr);
  const gh = Math.ceil(cellH * dpr);
  const sheet = document.createElement("canvas");
  sheet.width = gw * RAMP.length;
  sheet.height = gh;
  const ctx = sheet.getContext("2d");
  if (!ctx) return null;
  ctx.scale(dpr, dpr);
  ctx.font = `600 ${cellH}px ${GLYPH_FONT}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "center";
  ctx.fillStyle = `rgb(${rgb})`;
  RAMP.forEach((glyph, i) => ctx.fillText(glyph, (i * gw) / dpr + cellW / 2, 0));
  return sheet;
}

/** The command the hero's terminal line types while the portrait is pulled into its cursor. */
export const HERO_COMMAND = "open ./selected-work";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** How much of the command is typed for a given scroll-out progress (0..1). */
export function typedCommand(fall: number): string {
  const typed = Math.round(HERO_COMMAND.length * clamp01((fall - 0.12) / 0.62));
  return HERO_COMMAND.slice(0, typed);
}

export type VortexGlyph = { x: number; y: number; spin: number; fd: number };
export type VortexPoint = { x: number; y: number; scale: number; alpha: number; swallowed: boolean };

/**
 * Where a portrait glyph is while the hero scrolls out: it spirals into the target (the prompt's
 * cursor), its radius closing faster near the end, shrinking and fading over its last fifth.
 * `fd` staggers the glyphs; `spin` is the angle (radians) it turns on the way in.
 */
export function vortexPoint(c: VortexGlyph, target: { x: number; y: number }, fall: number): VortexPoint {
  const p = clamp01((fall - c.fd) / 0.5);
  if (p === 0) return { x: c.x, y: c.y, scale: 1, alpha: 1, swallowed: false };
  const e = p * p * (3 - 2 * p);
  const q = p * p;
  const vx = c.x - target.x;
  const vy = c.y - target.y;
  const r = Math.hypot(vx, vy) * (1 - q);
  const a = Math.atan2(vy, vx) + c.spin * e;
  return {
    x: target.x + Math.cos(a) * r,
    y: target.y + Math.sin(a) * r,
    scale: 1 - 0.55 * e,
    alpha: p > 0.8 ? (1 - p) / 0.2 : 1,
    swallowed: p >= 1,
  };
}
