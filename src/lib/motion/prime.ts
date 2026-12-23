import gsap from "gsap";

/**
 * Read each element's transform once, before any tween writes to the page. GSAP keeps what it
 * read, so creating the tweens afterwards no longer reads a style right after writing one, which
 * made the browser lay the whole page out again for every element.
 *
 * Left out: SVG parts (reading one writes a marker attribute) and anything hidden (to read those,
 * GSAP briefly shows them, and that write undoes the point). Tweens on those read as before.
 */
export function primeTransforms(els: Iterable<Element>) {
  for (const el of els) if (el instanceof HTMLElement && el.offsetParent) gsap.getProperty(el, "x");
}
