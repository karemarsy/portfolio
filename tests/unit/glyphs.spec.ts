import { expect, test } from "@playwright/test";
import { HERO_COMMAND, typedCommand, vortexPoint } from "../../src/lib/glyphs";

test("the command types as the glyphs arrive", () => {
  expect(typedCommand(0)).toBe("");
  expect(typedCommand(0.12)).toBe("");
  expect(typedCommand(0.74)).toBe(HERO_COMMAND);
  expect(typedCommand(1)).toBe("open ./selected-work");
});

test("a glyph starts where it was drawn", () => {
  expect(vortexPoint({ x: 100, y: 0, spin: 2, fd: 0 }, { x: 0, y: 0 }, 0)).toEqual({
    x: 100,
    y: 0,
    scale: 1,
    alpha: 1,
    swallowed: false,
  });
});

test("a glyph fades in its last fifth and is swallowed at the cursor", () => {
  const near = vortexPoint({ x: 100, y: 0, spin: 2, fd: 0 }, { x: 0, y: 0 }, 0.45);
  expect(near.alpha).toBeCloseTo(0.5, 2);
  expect(near.swallowed).toBe(false);
  expect(vortexPoint({ x: 100, y: 0, spin: 2, fd: 0 }, { x: 0, y: 0 }, 0.5).swallowed).toBe(true);
});

test("a later glyph waits for its turn", () => {
  const p = vortexPoint({ x: 40, y: 30, spin: -3, fd: 0.3 }, { x: 0, y: 0 }, 0.2);
  expect(p).toMatchObject({ x: 40, y: 30, scale: 1, alpha: 1 });
});
