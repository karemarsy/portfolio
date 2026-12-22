/**
 * The terminal line at the bottom of the hero. GlyphPortrait types into it and pulls the
 * portrait into its cursor as the hero scrolls away; under reduced motion it stays hidden.
 */
export function HeroPrompt() {
  return (
    <div className="hero-cmd" id="heroCmd" aria-hidden="true">
      <span className="hero-cmd-path">~/arsene</span>
      <span className="hero-cmd-dollar">$</span>
      <span className="hero-cmd-text" />
      <i className="hero-cmd-cursor" />
      <span className="hero-cmd-out">→ 4 projects</span>
    </div>
  );
}
