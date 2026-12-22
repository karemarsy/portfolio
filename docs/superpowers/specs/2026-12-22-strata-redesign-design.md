# Portfolio v2 — "Strata" redesign

Date: 2026-12-22 · Status: draft, awaiting approval

## Intent

A new release of Arsene Karema's portfolio (Next.js 16, Tailwind 4, this repo). The site exists to win senior
full-stack / backend roles (remote or Kigali), as the Contact section says. The new version must be memorable in
the first 30 seconds a recruiter spends on it, and then make the work easy to judge.

The concept (working name **Strata**) is **building it, end to end**. Arsene first chose rock layers, then a
building; both were dropped because visitors who are not developers would not read them (a building also suggests
construction work). The final metaphor is the developer's own machine, which everyone recognises: the hero's code
characters spiral into the cursor of a terminal line that opens the work; the career runs on a laptop that opens and boots,
each job opening as a window and each tool as an app in the dock; near the end the visitor builds a small app step
by step. It closes on "Let's build the whole thing."

## Goals

- Keep the hero exactly as it is (layout, copy, portrait drawn in code characters, colours, fonts).
- One coherent motion system: smooth scroll everywhere, one easing language, no section feeling bolted on.
- One 3D centrepiece (the strata descent) that tells the career story, plus light, pointer-driven 3D on the project cards and a few small toys (Inyange-style: each one says how to play it).
- Make the work easy to judge: 4 featured case studies with outcome, what Arsene owned, and key decisions.
- Stay fast and accessible: hero renders as today; 3D loads late; full fallback for reduced motion and weak devices.

## Non-goals

- No full explorable 3D world (option C, rejected: hides the work from skimmers).
- No change to brand colours, fonts or hero copy.
- No CMS, blog, sound, or i18n in this release.

## Anti-goals (failure even if it "works")

- The 3D is the thing people remember and the work is not.
- Scroll feels heavy, laggy or hijacked on a mid-range phone or laptop.
- Content is unreachable with a keyboard, a screen reader, or with reduced motion on.

## Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | **Strata**: hero kept, glyphs fall into a 3D rock cross-section that carries experience + stack; work cards dug out of the ground, then tilted on hover; case studies | Most distinctive, builds on ideas Arsene already owns (code glyphs, rock layers); most work | **Chosen by Arsene** |
| B | Clean premium: same structure, Lenis + GSAP reveals, 3D accents only | Safe and faster to build, but forgettable | Rejected |
| C | Full 3D world to explore | Impressive, hides work from 30-second skimmers | Rejected |

## Page structure (v2)

Order: Hero → Selected work → Career (the laptop) → About → How I build → Contact.

1. **Hero** — unchanged markup and copy. Additions:
   - Lenis smooth scroll from the first frame.
   - Portrait: slight 3D tilt toward the pointer (max ~6°), off on touch and reduced motion.
   - On scroll out (no pinning, so no empty screen), the portrait glyphs are pulled in a spiral, turning orange and
     shrinking, into the blinking cursor of a terminal line near the hero's bottom edge. The line types
     `~/arsene $ open ./selected-work` as they arrive, the cursor glows while glyphs land, and it prints
     `→ 4 projects` once the last glyph is in, just as Selected work comes up. This replaced the earlier wall of
     code bricks, which read as noise. There is **no ground line** (Arsene asked to remove it). This stays in the existing 2D canvas (`GlyphPortrait.tsx` gains a fall phase).
   - Small live status line: "Scroll to see it built · Kigali GMT+2 · Available for senior roles" (uses existing
     LocalTime).
2. **Selected work** — replaces the 15-card tilted wall.
   - 4 featured projects, large, one per scroll beat. Each shows outcome line, role, stack, "Read the case study".
   - Cards are plain DOM (sharp text, no WebGL). Entrance: a scroll-scrubbed clip-path reveal from the bottom up,
     the screenshot rising into view and settling from 1.12 to 1. No line at the reveal edge (Arsene asked to
     remove it; the reveal stays).
     Hover ("Move over a project to look around it"): tilt of at most ±6°, the screenshot shifts slightly behind,
     two chips (role, outcome) float in front at translateZ, and a soft glare follows the pointer.
     (Arsene rejected the earlier curved WebGL planes with scroll bend and pointer ripple: they made the cards
     look warped.)
   - "Index" below: the other 11 as a compact list, one row per project; hovering a row shows that project's own
     screenshot (`public/images/work/<slug>/01.webp`, or the top-level image for Glowell, Dacade, Folkdays)
     following the cursor.
   - Featured set proposed: ADFinance, Personal Finance Assistant, Jukar, Rock Tech Lithium (has an 8-screen
     gallery). Arsene to confirm.
3. **Career** (merges today's Experience and Tech Stack; nav label "Career") — pinned scene, ~8 viewport heights of
   scroll. Heading "Ten years on one laptop", intro: "Nine years building Octan Group, a year working online, and now
   fintech at ADFinance." Built with CSS 3D transforms and DOM content (not WebGL), so all text is sharp, selectable
   and read by screen readers.
   - The laptop is drawn like a real one: lid and base share one footprint and both have visible thickness, a full
     keyboard of individual keys, speaker grilles, trackpad, hinge, front lip, soft floor shadow, camera dot and
     screen glare. The zoom scales a 2D wrapper around the 3D scene, so depth scales with it.
   - It starts closed and slightly ajar, seen at a front three-quarter angle (AK logo on the lid), so it reads as a
     laptop at first glance; scrolling turns it to face you, opens the lid, it boots ("A. KAREMA · Loading ten
     years…"), then the screen fills the view below the nav.
   - The desktop has a menu bar, a dock of 16 apps (one per tool, coloured by kind) and a time bar from 2016 to now
     that draws each chapter at its real length, with a playhead moving through the years.
   - Three chapters open in order, one at a time, each centred and full size; the previous one steps aside, shrinks
     and dims (no bounce):
     1. Octan Group (Apr 2016 → Mar 2025, co-founder and head of frontend) — gets the most scroll: a year counter
        ticks 2016 → 2025, a row of year cells fills, and 20 small site tiles pile up as a "20+ web apps" counter rises.
     2. Online, freelance (Apr 2025 → Apr 2026) — Jukar, Personal Finance Assistant and Glowell slide in as shipped.
     3. ADFinance (May 2026 → now, "Now" badge) — fintech card: 40–60% less manual processing, a chart line draws,
        security and cloud chips.
     AUCA is no longer in this scene (education can live in About or the CV).
   - When a chapter is in front, the dock apps used there light up. Hover, focus or tap an app to outline every window
     that used it and dim the rest.
   - End state "All of it": the three windows side by side with 10 years · 3 chapters · 16 tools; click (or Enter) a
     window to read it full size, click again or Escape to put it back.
   - Reduced motion: an open laptop showing the end state, no scroll scenes.
4. **About** — current statement reveal kept; words light up as you scroll (already exists), moved onto Lenis/GSAP.
5. **How I build: from an idea to a live app** (new, between About and Contact; replaces the "One last dig" brush
   game and the later five-button build game, both judged unclear or too basic). A pinned scroll scene (~9 viewport
   heights) that follows one unnamed, made-up project, a web platform with live dashboards for an operations team,
   through the whole process Arsene uses on real projects. No product name and no existing project is shown: the
   point is the process. It shares the career laptop but is staged differently: the laptop stands at an
   angle on the right and the camera drifts slightly between phases, while a numbered process list on the left
   expands the active phase (one-line explanation plus tools) and fills a progress line.
   Each phase replaces the last one in the same app window, and the menu bar names the tool in use:
   1. Understand the people: board with interview quotes, three user stories with acceptance criteria and
      priorities (ops manager, dispatcher, admin), a version 1 scope (3 roles · 6 screens · 2 integrations) and a
      ticking checklist.
   2. Design the experience: design canvas where a dashboard wireframe turns into the real screen (side nav, KPI
      cards, chart, jobs list), a small component sheet appears, and a review comment is resolved.
   3. Model the data: four tables (organisations, jobs, users, audit_log) appear, relations draw, and sensitive
      fields are flagged as encrypted.
   4. Build the API: a NestJS controller is written line by line in an editor, then the terminal shows the requests
      answered.
   5. Secure it: a roles × permissions matrix fills cell by cell, cards for sign-in (Keycloak, MFA) and data
      protection (AES-256, key vault, hash search), and an audit log.
   6. Test it: seven readable test cases turn green, coverage climbs to 92%, 148 passing, load test figures.
   7. Ship it: a six-stage pipeline (commit → build → test → scan → package → deploy) runs, followed by deploy logs,
      the release notes and "Version 1.0.0 is live in production".
   8. Run and improve: production numbers, a traffic chart, a browser window with the live dashboard slides in and a
      new row flashes in, and user feedback becomes a new story for the next sprint.
   All figures are clearly part of the example product, not client results. Clicking a phase in the list scrolls
   to it. Reduced motion: no pinning; the list steps through the phases instantly. The screen is `aria-hidden`; the
   phase list carries the real text.
6. **Contact** (reworked; the orange sheet clashed with the dark sections above). Dark like the rest, with a soft
   orange glow at the top. The headline "Let's build the whole thing." is drawn with small code characters that
   fly in and assemble as you scroll; the cursor pushes them away and they spring back, and a click breaks them
   apart before they rebuild. Below it: a status pill (open to senior full-stack and backend roles, Kigali or
   remote), the email with a Copy button, Kigali time, LinkedIn and GitHub. On the right, a "Plan a project with
   me" card: pick what to build, when, and who you are, a terminal types the brief, and "Send this brief" opens an
   email with it filled in. A simple footer closes the page. Reduced motion or no canvas: the plain heading.
7. **Progress indicator** (whole page, wide screens only) — a thin track down the right edge. A small glowing
   orange thumb glides with scroll progress and shows ▼/▲ plus the section or current window (Work, Career · booting up,
   Window · Octan Group … Window · ADFinance, All of it, About, Build, Contact), with a soft ring pulse at each
   change. `aria-hidden`.
8. **Smooth motion throughout** — section headings rise in line by line, the Index rows and build steps stagger
   in, captions fade between steps; all off with reduced motion.

## Routes and case study pages

- `/projects/[slug]` is a **new** route (today only `/projects` exists, with a dialog per project), built for the 4
  featured: problem, what I owned, 2–3 decisions with trade-offs, outcome, gallery. Shared-element transition from
  the gallery plane into the page header.
- Data model: `Project` gains an optional `caseStudy` object ({ problem, owned, decisions[{title, tradeoff}],
  outcome }). Only the 4 featured have it.
- `/projects` stays as the full list (same Index rows as the home page). Non-featured rows keep opening the
  existing `ProjectOverlay` dialog, so it is reused, not deleted; they get no URLs of their own.
- Sitemap gains the 4 case study URLs.

## Delivery order

1. The throwaway prototype and video are reviewed by Arsene. **Production work starts only after Arsene's sign-off**;
   laptop look and scroll timing are fixed in the prototype.
2. Commit the current uncommitted `copy-refresh` work as the base, then branch `redesign` from it.
3. Production build, behind the same reduced-motion and fallback rules.

## Existing motion pieces

- Kept: magnetic buttons and tilt from `MotionEffects`, re-timed to the GSAP ease.
- Replaced: `DeckMotion` and the pinned project wall (by the gallery + Index), `ExperienceTimeline` (by Strata),
  `StackStrata` stays only as the reduced-motion / fallback view.
- `ScrollCursor`: see Open for Arsene.

## Tests

The suite is partly stale (it still checks the deleted Stack Explorer). Bar for v2: all tests for sections that
survive pass; tests for removed sections are rewritten for their replacements; new tests cover reduced motion,
the 2D fallback, the case study routes and keyboard access through the pinned sections.

## Motion system

- Lenis drives scroll; GSAP ticker drives Lenis; ScrollTrigger reads Lenis (`lagSmoothing(0)`).
- One ease family (existing `--ease`, cubic-bezier(0.2, 0.8, 0.2, 1)) and GSAP equivalent; durations 0.6–1.2s.
- Scroll progress is passed into the 3D scene as a number (no React state per frame).
- `prefers-reduced-motion: reduce`: no smooth scroll, no glyph fall, no pinning; Strata becomes the current 2D
  strata chart plus static experience list; work cards show fully with no reveal or tilt; the lift indicator jumps instead of gliding; the build game still works
  (it is user-driven) without its pop animations.

## 3D and performance

- No WebGL is needed: the career laptop is CSS 3D transforms on DOM content, scrubbed by GSAP; the hero stays
  2D canvas. Drop `three` from the plan unless a later piece needs it.
- Keep the laptop scene cheap: transform and opacity only, `will-change` on the laptop while pinned, no
  backdrop-filter except the dock.
- Narrow screens: the laptop's window text gets small; show bullets only on wide screens and test at 390px.
- Targets: Lighthouse performance ≥ 90 on desktop, LCP unchanged vs today, 60 fps on a mid laptop, ≥ 45 on a
  mid-range phone or fallback engages.

## Accessibility

- All content stays real HTML next to (not inside) the canvases; canvases are `aria-hidden`.
- Every pinned section is keyboard reachable; the dock apps are real buttons.
- Existing Playwright suite stays green; add checks for reduced-motion and the fallback path.

## Libraries

Installed: `gsap`, `@gsap/react`, `lenis`. Nothing else to add for v2 (no three.js needed).
React Bits: only where a component fits the system (e.g. a text reveal), copied in by hand (no shadcn init, so
`globals.css` is not rewritten).

## Prototype

A throwaway, standalone HTML prototype (GSAP + Lenis, CSS 3D) shows the look and motion of the hero bridge,
the strata descent and the work gallery, plus a screen-recorded video. It is not production code.

## Open for Arsene

- Which 4 projects are featured (proposal above).
- Case study content: proposed that the builder drafts all four from existing descriptions and experience data,
  and Arsene corrects them and adds the numbers he can publish. Launch waits on his corrections.
- `ScrollCursor` (the cursor ring + scroll progress ring): proposed to keep it, but hide it over the work
  cards, the Index and the build game, where the tilt, the following screenshot and the buttons take over.

## Left to the builder

Exact laptop materials and colours (within the brand palette), camera path timing, mobile breakpoints for the scene,
component file layout.
