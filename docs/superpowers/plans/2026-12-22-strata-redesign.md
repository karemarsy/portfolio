# Strata Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship portfolio v2 ("Strata"): the hero vortex into a terminal prompt, 4 featured projects plus an Index, the career laptop, the "How I build" process scene, the code-headline contact section, case study pages, and one smooth motion system, all with full reduced-motion and keyboard paths.

**Architecture:** Lenis smooth scroll driven by the GSAP ticker, with ScrollTrigger scrubbing timelines per section, in client components mounted inside server-rendered sections. All text is real DOM. The laptops are CSS 3D transforms. The only canvases are the hero portrait and the contact headline, both `aria-hidden`. The approved look, copy and timing live in the prototype `docs/superpowers/prototype/strata-v6.html`. Port its CSS and timelines; don't redesign them.

**Tech Stack:** Next.js 16.4.5 (App Router), React 19.3, Tailwind 4 plus `globals.css`, gsap 3.15 + ScrollTrigger, @gsap/react, lenis 1.3, Playwright 1.65 (e2e and pure-function specs).

**Spec:** `docs/superpowers/specs/2026-12-22-strata-redesign-design.md`

## Global Constraints

- Next.js 16 differs from training data. Before writing route, metadata or `params` code, read `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md` and the API reference for `generateStaticParams` and `notFound`. In this version `params` is a Promise.
- No new dependencies. Use gsap, @gsap/react and lenis, which are already installed. No three.js and no shadcn init.
- Hero markup, copy, colours and fonts don't change. Only the scroll-out (vortex) and pointer tilt are added.
- Palette: basalt `#1e2124`, mist `#e9ecea`, hill `#2f5d50`, accent `#f2994a`. One ease: `cubic-bezier(0.2, 0.8, 0.2, 1)` (`--ease`). In GSAP it is `"power3.out"`. Durations are 0.6–1.2s.
- `prefers-reduced-motion: reduce`: no Lenis, no glyph vortex, no pinning, no scrubbed scenes. Every scene renders its end state statically.
- Canvases and decorative scene layers are `aria-hidden`. The text a visitor needs is real HTML outside them.
- Order on the page: Hero → Selected work (`#work`) → Career (`#career`) → About (`#about`) → How I build (`#build`) → Contact (`#contact`). Nav labels: Work, Career, About, plus "Get in touch".
- All process-scene figures belong to the made-up example product. No product name, no client names, no RIMIS names or figures.
- Contact email `karemarsy@gmail.com`; LinkedIn `https://www.linkedin.com/in/karema-arsene/`; GitHub `https://github.com/karemarsy`. Always read them from `src/data/site.ts`.
- Commits: no AI attribution lines (no Co-Authored-By, no "Generated with"). Don't push.
- Each task ends with `npm run typecheck && npm run lint` clean and that task's Playwright specs green.

## Review Focus

1. **Reload or deep link mid-page** (`/#contact`, `/#build`, refresh while pinned): every scrubbed scene must show the state for the current scroll position, not its start state (`invalidateOnRefresh`, refresh after fonts load). Test owner: Task 11.
2. **Resize or rotate while a scene is pinned:** the laptop refits, the vortex target is recomputed, and there's no horizontal overflow. Test owner: Task 7.
3. **Keyboard only:** Tab reaches the dock apps, the chapter windows ("All of it"), the process phase buttons and the planner chips. Focusing a phase button scrolls to that phase. Test owner: Task 9.
4. **Fonts arriving late:** the contact code headline is sampled from the rendered font. It must rebuild on `document.fonts.ready` and on resize, or the letters come out in the fallback font's shape. Test owner: Task 10.
5. **Planner edge cases:** with nothing picked, Send is `aria-disabled` and not a working link. Picks containing `&` or `+` are URL-encoded in the mailto. Test owner: Task 10.

---

## File map

```
src/lib/motion/SmoothScroll.tsx      client: Lenis + GSAP ticker + ScrollTrigger, mounted once in page
src/lib/motion/reduced.ts            prefersReducedMotion(): boolean, useReducedMotion(): boolean
src/lib/motion/marker.ts             setMarkerLabel(label: string), subscribeMarker(fn): () => void
src/lib/glyphs.ts                    (exists) + vortexPoint(), typedCommand()
src/lib/projects.ts                  (exists) + featuredProjects(), indexProjects(), projectBySlug()
src/lib/career.ts                    yearAt(t: number): number
src/lib/brief.ts                     buildBrief(sel), briefMailto(sel, email)
src/data/projects.ts                 + featured?, card?, caseStudy?
src/data/career.ts                   chapters, dockApps, CAREER_KEYS
src/data/process.ts                  phases (8), dashboard figures
src/components/hero/HeroPrompt.tsx   the terminal line
src/components/work/FeaturedWork.tsx, WorkIndex.tsx
src/components/laptop/Laptop.tsx     shared CSS 3D laptop (lid, base, keyboard, screen slot)
src/components/career/CareerScene.tsx, ChapterWindow.tsx, Dock.tsx, TimeBar.tsx
src/components/build/ProcessScene.tsx, PhaseList.tsx, Dashboard.tsx, panels/*.tsx (8 files)
src/components/contact/CodeHeadline.tsx, ProjectPlanner.tsx
src/components/effects/ScrollMarker.tsx
src/app/projects/[slug]/page.tsx
tests/unit/*.spec.ts                 pure-function specs (Playwright runner, no page)
```

CSS is ported from the prototype into `src/app/globals.css`, one commented block per section, using the prototype's class names. To find a section in the prototype, search for its `/* ... */` header comment (for example `/* career:`, `/* process:`, `/* a dense, scalable statistics dashboard`, `/* contact:`).

Removed by the end: `DeckMotion.tsx`, `ExperienceTimeline.tsx`, `sections/Experience.tsx`, `sections/TechStack.tsx`, `ProjectWall.tsx`, `ProjectCard.tsx`. `StackStrata.tsx` is deleted too: the spec's later Career section makes the reduced-motion view the laptop's end state, which supersedes the older "2D strata chart" line. `ProjectOverlay.tsx` stays for the Index rows on `/projects`.

---

### Task 1: Motion foundation

**Files:**
- Create: `src/lib/motion/SmoothScroll.tsx`, `src/lib/motion/reduced.ts`, `src/lib/motion/marker.ts`
- Modify: `src/app/page.tsx` (mount `<SmoothScroll />` once, before `<main>`), `src/app/layout.tsx` (drop `data-scroll-behavior="smooth"`, since Lenis owns scrolling)
- Test: `tests/motion.spec.ts`

**Interfaces:**
- Produces: `prefersReducedMotion(): boolean`, `useReducedMotion(): boolean` (SSR-safe, `false` on the server); `setMarkerLabel(label: string): void`, `subscribeMarker(fn: (label: string) => void): () => void`; `<SmoothScroll />` registers ScrollTrigger once, adds class `lenis` to `<html>` when active, calls `gsap.ticker.lagSmoothing(0)`, makes in-page `#hash` links scroll through Lenis, and calls `ScrollTrigger.refresh()` once after `document.fonts.ready`.

- [ ] **Step 1: Write failing tests** in `tests/motion.spec.ts`:
  - `smooth scroll is active` → `expect(page.locator("html")).toHaveClass(/lenis/)`
  - `reduced motion disables smooth scroll` → with `page.emulateMedia({ reducedMotion: "reduce" })` before `goto`, `html` has no `lenis` class
  - `hash links still reach their section` → click nav "Career", then `expect(page.locator("#career")).toBeInViewport()` (this fails until Task 7 adds `#career`. Mark it `test.fixme` until then.)
- [ ] **Step 2:** Run `npx playwright test tests/motion.spec.ts`. Expected: the first test fails (no `lenis` class).
- [ ] **Step 3:** Implement the three files. Lenis options: `{ lerp: 0.1, smoothWheel: true }`. Tick: `gsap.ticker.add((t) => lenis.raf(t * 1000))`. Wire `lenis.on("scroll", ScrollTrigger.update)`. The cleanup destroys Lenis and removes the ticker callback.
- [ ] **Step 4:** Run the tests. Expected: the first two pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Lenis smooth scroll driven by the GSAP ticker"`

### Task 2: Project data — featured set and case studies

**Files:**
- Modify: `src/data/projects.ts`, `src/lib/projects.ts`
- Test: `tests/unit/projects.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type CaseStudy = { problem: string; owned: string[]; decisions: { title: string; tradeoff: string }[]; outcome: string; draft: boolean };
  // Project gains: featured?: 1 | 2 | 3 | 4; card?: { role: string; outcome: string }; caseStudy?: CaseStudy
  featuredProjects(): Project[]                 // 4, ordered by `featured`
  indexProjects(): ProjectEntry[]               // the other 11, in workGroups order
  projectBySlug(slug: string): Project | undefined
  ```
- Featured order (the spec's proposal; Arsene to confirm): 1 `adfinance`, 2 `personal-finance-assistant`, 3 `jukar`, 4 `rock-tech-lithium`. Copy the `card` text (role and outcome chips) from the prototype's `#work` cards.

- [ ] **Step 1: Write failing tests:** `featuredProjects().map(p => p.slug)` → `["adfinance","personal-finance-assistant","jukar","rock-tech-lithium"]`; `indexProjects()` has length 11 and contains none of those; every featured project has a `caseStudy` with 2–3 `decisions` and a non-empty `card.role`; `projectBySlug("nope")` → `undefined`.
- [ ] **Step 2:** Run `npx playwright test tests/unit/projects.spec.ts`. Expected: FAIL, the functions aren't defined.
- [ ] **Step 3:** Implement the types and helpers. Draft the 4 case studies from each project's `description` and `src/data/experience.ts` with `draft: true`. Use no figures that aren't already in the repo data (for example the "40–60%" from experience). Arsene corrects them before launch.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Mark four featured projects and add draft case studies"`

### Task 3: Hero — vortex into the terminal prompt

**Files:**
- Modify: `src/lib/glyphs.ts`, `src/components/animations/GlyphPortrait.tsx`, `src/components/sections/Hero.tsx`, `src/app/globals.css` (`.hero-cmd` block from the prototype)
- Create: `src/components/hero/HeroPrompt.tsx`
- Test: `tests/unit/glyphs.spec.ts`, `tests/hero.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  const HERO_COMMAND = "open ./selected-work";
  typedCommand(fall: number): string   // HERO_COMMAND.slice(0, round(len * clamp((fall - 0.12) / 0.62)))
  vortexPoint(c: { x: number; y: number; spin: number; fd: number }, target: { x: number; y: number }, fall: number):
    { x: number; y: number; scale: number; alpha: number; swallowed: boolean }
  ```
  `vortexPoint` uses p = clamp((fall − fd) / 0.5), e = smoothstep(p), q = p². The radius is the distance × (1 − q), the angle is the start angle + spin·e, scale = 1 − 0.55e, alpha = 1 until p > 0.8 then (1 − p)/0.2, and `swallowed` = p ≥ 1. These are the prototype's `drawGlyphs` values.
- `HeroPrompt` renders `#heroCmd` (`aria-hidden`) with `~/arsene`, `$`, the typed text, the cursor `#cmdCur`, and `→ 4 projects` shown when `.done`. GlyphPortrait reads the cursor's rect each frame as its target and sets `--glow` on the cursor (arriving glyphs / 120, capped at 1).
- Scroll: one ScrollTrigger on `.hero`, `start: "top top"`, `end: "bottom 55%"`, `scrub: 0.4`, `fall = min(1, progress * 1.1)`. `.done` is set when `fall > 0.97`. The pointer tilt (≤6°) is off once fall > 0.01.

- [ ] **Step 1: Write failing unit tests:** `typedCommand(0)` → `""`; `typedCommand(0.74)` → `"open ./selected-work"`; `vortexPoint({x:100,y:0,spin:2,fd:0},{x:0,y:0},0)` → `{x:100,y:0,scale:1,alpha:1,swallowed:false}`; at `fall = 0.5` (p = 1) `swallowed` is `true`; at `fall = 0.45` (p = 0.9) alpha ≈ 0.5 (±0.01).
- [ ] **Step 2: Write failing e2e tests** in `tests/hero.spec.ts`: `scrolling out types the command` → scroll to 0.9 × hero height, poll `#heroCmd` text to contain `open ./selected-work` and its class to contain `done`; `reduced motion: no prompt, portrait still drawn` → `#heroCmd` has opacity 0, and the existing canvas-painted check passes.
- [ ] **Step 3:** Run both specs. Expected: FAIL.
- [ ] **Step 4:** Implement. Add the vortex to GlyphPortrait, keeping the existing portrait build and draw-in code unchanged.
- [ ] **Step 5:** Run both specs and the existing `glyph portrait draws onto the canvas` test. Expected: PASS.
- [ ] **Step 6:** Commit: `git commit -m "Pull the hero portrait into a terminal prompt on scroll"`

### Task 4: Selected work — featured cards and Index

**Files:**
- Create: `src/components/work/FeaturedWork.tsx`, `src/components/work/WorkIndex.tsx`
- Modify: `src/components/sections/SelectedWork.tsx`, `src/app/projects/page.tsx` (use `WorkIndex` with `onOpen` → `ProjectOverlay`), `src/app/globals.css` (prototype `/* work */` and `/* project cards` blocks; no seam line)
- Delete: `src/components/projects/ProjectWall.tsx`, `src/components/ui/ProjectCard.tsx`, `src/components/effects/DeckMotion.tsx`
- Test: `tests/work.spec.ts`. Delete the stale tests `project deck lists every project…` and `pinned deck cards recede…`.

**Interfaces:**
- Consumes: `featuredProjects()`, `indexProjects()` (Task 2), `useReducedMotion()` (Task 1).
- Produces: `<FeaturedWork projects={Project[]} />` renders one `<article>` per project with a heading, the outcome, the role, the stack and a link "Read the case study" → `/projects/<slug>`. `<WorkIndex entries={ProjectEntry[]} onOpen?={(slug: string) => void} />` renders an `<ol>`. Each row is a `<button>` when `onOpen` is given, otherwise plain text. The preview image follows the cursor and is `aria-hidden`.
- Motion values: clip-path reveal `--r` 0→1 scrubbed from `top 92%` to `top 38%`; image scale 1.12→1; hover tilt ±6° Y / ±4.5° X; chips at translateZ, entering with `back.out(2)` and a 0.12s stagger. Tilt and preview are off on touch and under reduced motion.

- [ ] **Step 1: Write failing tests:** 4 `#work article` elements, each with a link named `Read the case study` whose href is `/projects/<slug>`, in the featured order; `#work ol li` count 11; under reduced motion, the first card image's computed `transform` is `none` and its `clip-path` is `none`; on `/projects`, clicking the first Index row shows a `dialog`.
- [ ] **Step 2:** Run `npx playwright test tests/work.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement and port the CSS.
- [ ] **Step 4:** Run the work spec and the full suite. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Replace the project wall with four featured cards and an Index"`

### Task 5: Case study pages

**Files:**
- Create: `src/app/projects/[slug]/page.tsx`
- Modify: `src/app/sitemap.ts`
- Test: `tests/case-study.spec.ts`

**Interfaces:**
- Consumes: `featuredProjects()`, `projectBySlug()` (Task 2).
- Produces: `generateStaticParams()` returns the 4 featured slugs. `dynamicParams = false`. A non-featured or unknown slug returns 404. `generateMetadata` sets the title `"<Project> — case study · Arsene Karema"`. The page sections are "The problem", "What I owned", "Key decisions" (each decision as an `h3` plus its trade-off), "Outcome", and a gallery from `project.gallery ?? [project.image]`. A visible "Draft" note shows while `caseStudy.draft` is true.
- Sitemap: add `/projects/<slug>` for the 4, `changeFrequency: "monthly"`, `priority: 0.7`.
- The shared-element transition from the spec: add it only if the View Transitions API works here without new dependencies; skip it otherwise and say so in the commit message.

- [ ] **Step 1: Write failing tests:** `/projects/jukar` shows `h1` "Jukar" and the headings "The problem", "What I owned", "Key decisions", "Outcome"; `/projects/glowell` responds 404; `/sitemap.xml` contains `/projects/rock-tech-lithium`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Read the Next 16 docs named in Global Constraints first.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Add case study pages for the four featured projects"`

### Task 6: Shared laptop and career data

**Files:**
- Create: `src/components/laptop/Laptop.tsx`, `src/data/career.ts`, `src/lib/career.ts`
- Modify: `src/app/globals.css` (prototype block from `/* the device:` up to `/* window bodies */`)
- Test: `tests/unit/career.spec.ts`

**Interfaces:**
- Produces:
  ```tsx
  <Laptop id?: string; menubar: ReactNode; children: ReactNode /* screen content */ />
  // DOM: .lap-zoom > .laptop > (.lid > lid-edge, lid-side l/r, lid-back, lid-front > .lscreen) + (.base > b-shadow, b-front, b-side, hinge, spk l/r, .keys, pad, lip)
  // .keys renders 6 rows of keys in JSX (no DOM injection after mount)
  type Chapter = { id: "octan" | "freelance" | "adfinance"; name: string; from: string; to: string; role: string; start: number; end: number };
  chapters: Chapter[]          // Octan 2016.25→2025.2, Online freelance 2025.25→2026.3, ADFinance 2026.35→now
  dockApps: { id: string; label: string; kind: "frontend" | "backend" | "data" | "infra" | "security"; chapters: Chapter["id"][] }[]  // 16, from the prototype dock
  CAREER_KEYS: [number, number][] = [[2.3,2016.25],[4.5,2025.2],[5.0,2025.25],[5.9,2026.3],[6.3,2026.35],[7.0,2026.97]]
  yearAt(t: number): number    // piecewise linear between CAREER_KEYS, clamped at both ends
  ```
- Hard rule: GSAP scale, x and y go on `.lap-zoom` (2D), and rotations go on `.laptop`. Scale on a preserve-3d element doesn't scale Z.

- [ ] **Step 1: Write failing tests:** `yearAt(0)` → 2016.25; `yearAt(4.5)` → 2025.2; `yearAt(5.45)` ≈ 2025.775 (±0.001); `yearAt(99)` → 2026.97; `dockApps.length` → 16; every `dockApps[i].chapters` entry is a valid chapter id.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement and port the device CSS.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Add the shared CSS 3D laptop and career data"`

### Task 7: Career scene

**Files:**
- Create: `src/components/career/CareerScene.tsx`, `ChapterWindow.tsx`, `Dock.tsx`, `TimeBar.tsx`, `src/components/sections/Career.tsx`
- Modify: `src/app/page.tsx` (replace `<Experience />` and `<TechStack />` with `<Career />` at `#career`), `src/components/layout/Navbar.tsx` and `MobileMenu.tsx` (labels Work, Career, About), `src/app/globals.css` (prototype `/* career:`, `/* window bodies */`, `/* time bar:` blocks)
- Delete: `sections/Experience.tsx`, `sections/TechStack.tsx`, `effects/ExperienceTimeline.tsx`, `ui/StackStrata.tsx`, plus `ui/ExperienceItem.tsx` and `data/skills.ts` if nothing imports them afterwards
- Test: `tests/career.spec.ts`. Delete the stale tests `experience entries expand…`, `stack layers open…`, `stack plates light up…`, `experience rail fills…`. In `renders every section…`, list the ids `top, work, career, about, contact` (Task 9 adds `build`).

**Interfaces:**
- Consumes: `<Laptop>`, `chapters`, `dockApps`, `yearAt` (Task 6); `setMarkerLabel` (Task 1).
- Produces: section `#career` with `h2` "Ten years on one laptop" and the intro "Nine years building Octan Group, a year working online, and now fintech at ADFinance." The pinned scene is 860vh. Marker labels: "Career · booting up", "Window · Octan Group", "Window · Freelance", "Window · ADFinance", "All of it".
- Timeline (prototype `CAREER` script): laptop rotation `{x:-40,y:-32}` → `{-16,0}`; zoom scale `fit()*0.42` → `*0.64` → `fit()`; lid −76 → 4 → 0; boot; Octan opens at 2.0 and parks left at 4.65 (`scale .5, y 14`); Freelance opens at 4.8 and parks right at 6.05; ADFinance opens at 6.2 and its line draws at 6.5; "All of it" at 7.4. Use `scrub: 1` and `invalidateOnRefresh: true`. The Octan year counter and the time-bar playhead read `yearAt(tl.time())`.
- Interaction: in "All of it", the windows are `button`s. Click or Enter zooms a window and Escape restores it. Dock apps are `button`s; hover, focus or tap adds class `lit` to the windows whose chapter uses that app.
- Reduced motion: no pin; render the open laptop in the "All of it" state.
- Below 760px: no window bullets; the scene fits 390px with no overflow.

- [ ] **Step 1: Write failing tests:**
  - `career scene reaches All of it` → scroll to the end of `#career`, then poll that `#allcard` is visible
  - `dock app highlights its windows` → focus the dock button "React"; the Octan and ADFinance windows get class `lit`
  - `window opens with Enter and closes with Escape` (in the "All of it" state)
  - `reduced motion shows the end state without pinning` → `#career` height < 3 × viewport and `#allcard` is visible
  - **Review Focus 2:** `resize mid-pin keeps the laptop in view` → scroll halfway into `#career`, set the viewport to 1024×768 and then 390×844; each time, the `.lap-zoom` box is within the viewport width and `scrollWidth − innerWidth ≤ 0`
- [ ] **Step 2:** Run `npx playwright test tests/career.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. One `useGSAP` per scene, scoped to the section ref.
- [ ] **Step 4:** Run the career spec, then the full suite. Expected: PASS. Remove the `fixme` on the Task 1 hash-link test; it should pass now.
- [ ] **Step 5:** Commit: `git commit -m "Tell the career on a laptop that opens and boots"`

### Task 8: Process data, panels and dashboard

**Files:**
- Create: `src/data/process.ts`, `src/components/build/Dashboard.tsx`, `src/components/build/panels/{Board,Design,DataModel,Code,Security,Tests,Ship,Run}.tsx`
- Modify: `src/app/globals.css` (prototype blocks `/* process:` through `/* the live product`, skipping `/* (old phone styles, unused) */`)
- Test: `tests/unit/process.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Phase = { key: "understand"|"design"|"data"|"api"|"security"|"tests"|"ship"|"live"; label: string; text: string; tools: string; tool: string /* menubar */; title: string /* window title */ };
  phases: Phase[]   // labels in order: Understand the people, Design the experience, Model the data, Build the API, Secure it, Test it, Ship it, Run and improve
  dashboard: { kpis: {label: string; value: string; tone?: "hl" | "late"}[]; regions: [string, number][]; types: [string, number][]; onTime: number; monthly: number[]; status: { done: number; progress: number; late: number }; summary: string }
  <Dashboard size?: "frame" | "live" />
  ```
- Dashboard content (exact, from the prototype): KPIs 18,426 Jobs in 2026 · 3,912 Customers · 128 Open now · 7 Late today · 64 Done today · 18 min Avg. response · 86 Technicians on shift · 4.7/5 Customer rating; Jobs by region North 5,214 · Central 4,880 · East 3,102 · West 2,655 · South 1,904; Jobs by type Install 6,120 · Repair 5,430 · Inspection 3,980 · Maintenance 2,210 · Other 686; Closed on time 92%; monthly jobs Jan–Sep `[1690,1752,1801,1795,1880,1964,2040,2188,2310]`; status Done 81% · In progress 15% · Late 4%; summary "18,426 jobs so far in 2026 across 5 regions. 92% were closed on time; the North region is the busiest, and requests grew 27% since January."
- The panel copy (stories, tables, controller code, roles matrix, tests, pipeline, run figures) comes from the prototype's `#build` markup as-is. The panels are presentational and `aria-hidden`; the phase list carries the real text.

- [ ] **Step 1: Write failing tests:** `phases.length` → 8 with the labels in the order above; keys unique; `dashboard.regions` values sum to 17,755; `dashboard.status` parts sum to 100.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the data, the eight panels and the Dashboard. Port the CSS.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Add the process phases, panels and statistics dashboard"`

### Task 9: Process scene

**Files:**
- Create: `src/components/build/ProcessScene.tsx`, `src/components/build/PhaseList.tsx`, `src/components/sections/HowIBuild.tsx`
- Modify: `src/app/page.tsx` (insert `<HowIBuild />` at `#build` between About and Contact), `tests/portfolio.spec.ts` (add `build` to the section ids)
- Test: `tests/build.spec.ts`

**Interfaces:**
- Consumes: `<Laptop>` (Task 6), `phases`, panels, `<Dashboard>` (Task 8), `setMarkerLabel` (Task 1).
- Produces: section `#build` with eyebrow "How I build · idea → live", `h2` "From an idea to a live app.", the lede "Follow one example project, a web platform with live dashboards for an operations team, through every step I take on real work.", and an `ol` of 8 phase `button`s; the active `li` has `aria-current="step"`.
- Timing: `S(k) = 0.8 + k * 1.2`, `END = S(8) + 0.3`, section height 1000vh. Panel inner animations finish by `S(k) + 0.92`; `jumpTime(k) = k === 7 ? END : S(k) + 0.92`. Laptop fit `min(stageW*0.8/1100, stageH*0.7/708)`, x = −5% of the stage. The live window (`#pPhone`, `width: min(64%, 860px)`, `aspect-ratio: 16/13.4`) enters at `S(7) + 0.2` (from y 160, rotationY −18, rotation 3 to 0, 0, −1.5). KPIs rise at `+0.25`, bars grow at `+0.3`, the line draws at `+0.35` (dash 1500), and the new row flashes at `+0.7`. Marker label: `"Process · " + ["Understand","Design","Data","API","Security","Tests","Ship","Live"][k]`.
- A phase button click (or Enter) scrolls through Lenis to the scroll position of `jumpTime(k)`.
- Reduced motion: no pin; clicking a phase sets the timeline to `jumpTime(k)` instantly.

- [ ] **Step 1: Write failing tests:**
  - `phases advance with scroll` → at 55% of `#build`'s pinned scroll distance (t ≈ 5.9 of END = 10.7; S(4) = 5.6 ≤ t < S(5) = 6.8, so k = 4), the `li[aria-current=step]` text contains "Secure it"
  - `run phase shows the live dashboard` → at the end, `#pPhone` is visible and contains "18,426"
  - **Review Focus 3:** `keyboard reaches and drives the phases` → Tab until the "Test it" button is focused, press Enter, then poll that "Test it" has `aria-current`
  - `reduced motion: no pin, phases still switch` → `#build` height < 3 × viewport; click "Ship it", and its panel is the visible one
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the build spec and the full suite. Expected: PASS.
- [ ] **Step 5:** Commit: `git commit -m "Show the process from idea to live on an angled laptop"`

### Task 10: Contact — code headline and project planner

**Files:**
- Create: `src/lib/brief.ts`, `src/components/contact/CodeHeadline.tsx`, `src/components/contact/ProjectPlanner.tsx`
- Modify: `src/components/sections/Contact.tsx`, `src/components/layout/Footer.tsx`, `src/app/globals.css` (prototype `/* contact:` block; remove the orange contact sheet styles)
- Test: `tests/unit/brief.spec.ts`, `tests/contact.spec.ts`. Move the old `contact: mailto link, copy email and Kigali time` test here and keep its assertions.

**Interfaces:**
- Produces:
  ```ts
  type BriefSelection = { build: string[]; when?: string; who?: string };
  BUILD_OPTIONS = ["Web platform","Dashboard","API and integrations","Fintech feature","Rescue a project"]
  WHEN_OPTIONS = ["This month","Next quarter","Just exploring"]; WHO_OPTIONS = ["A startup","A company","A recruiter"]
  buildBrief(sel: BriefSelection): string[]   // ["> building: A + B", "> timeline: …", "> from: …", "> status: ready to talk ✓"]; [] when nothing is picked
  briefMailto(sel: BriefSelection, email: string): string | null   // null when nothing is picked; subject "Project: <build joined by ' + '>"; body opens "Hi Arsene,"
  ```
- `CodeHeadline` samples the `h2` "Let's build *the whole thing.*" (line 1 mist, line 2 accent; font `clamp(40px,10vw,180px)/.9`, `white-space: nowrap`) into particles: step 7px (5 below 760px), 10px mono characters `{}<>/=;()[]+*#$&01`. Assembly is scrubbed by a ScrollTrigger on the stage (`top 95%` → `top 35%`, scrub 0.6). The cursor repels within 90px with a spring (pull back 0.06, damping 0.84); a click scatters them. The loop runs only while the stage is intersecting, and the particles rebuild on `document.fonts.ready` and on resize. The real `h2` stays in the DOM with `color: transparent` while the canvas is live. Under reduced motion, or with no canvas, there is only the plain `h2`.
- The planner is a `<form>` with three `fieldset`s of toggle `button`s (`aria-pressed`; build is multi-pick, when and who are single). `pre#ctOut` has `aria-live="polite"` and types the brief. The Send link `#ctSend` has `aria-disabled="true"` and no href until something is picked.
- Left column: status pill "Open to senior full-stack and backend roles · Kigali or remote", the paragraph from the prototype, the email plus `CopyEmailButton`, Kigali `LocalTime`, LinkedIn and GitHub. Footer: "© 2026 Arsene Karema · Built with Next.js, GSAP and Lenis · Back to top ↑".

- [ ] **Step 1: Write failing unit tests:** `buildBrief({build:[]})` → `[]`; `briefMailto({build:[]}, e)` → `null`; `briefMailto({build:["Web platform","Dashboard"],when:"Next quarter",who:"A company"},"karemarsy@gmail.com")` starts with `mailto:karemarsy@gmail.com?subject=Project%3A%20Web%20platform%20%2B%20Dashboard`; **Review Focus 5:** a pick `"R&D"` appears as `R%26D`.
- [ ] **Step 2: Write failing e2e tests:** pick "Web platform", "Dashboard", "Next quarter", "A company", then `#ctOut` contains `> status: ready to talk ✓` and `#ctSend` href starts with `mailto:`; with nothing picked, `#ctSend` has `aria-disabled="true"` and no `href`; **Review Focus 4:** after `document.fonts.ready`, scroll the headline into view, then the canvas has more than 300 painted samples and its CSS width equals the `h2`'s width; under reduced motion there's no canvas and the `h2` colour isn't transparent. Keep the copy-email and Kigali time assertions.
- [ ] **Step 3:** Run both. Expected: FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run. Expected: PASS.
- [ ] **Step 6:** Commit: `git commit -m "Rebuild the contact section with a code headline and a project planner"`

### Task 11: Scroll marker, entrances, cursor and About

**Files:**
- Create: `src/components/effects/ScrollMarker.tsx`
- Modify: `src/components/effects/ScrollCursor.tsx` (hidden over `[data-cursor-off]`; add that attribute to the featured cards, the Index and the process stage), `src/components/effects/MotionEffects.tsx` (re-time to `power3.out`), `src/components/ui/StatementReveal.tsx` (driven by ScrollTrigger instead of its own scroll listener), `src/app/page.tsx` (mount `<ScrollMarker />`), `src/app/globals.css` (prototype `/* scroll marker:` block)
- Test: `tests/marker.spec.ts`. In `tests/portfolio.spec.ts`, update the cursor test (the ring hides over `[data-cursor-off]`) and the decorative-layers test (add `#lift`, `.hero-cmd`, the contact canvas and the process stage).

**Interfaces:**
- Consumes: `subscribeMarker` (Task 1) and the labels every scene sets ("Work", "About" and "Contact" are set here by plain ScrollTriggers at `top center`).
- Produces: `#lift` on the right edge, ≥ 1100px only, `aria-hidden`. The thumb glides (eased 0.12 per frame; jumps under reduced motion), shows ▼/▲ by scroll direction, and pulses a ring when the label changes. Entrances: headings rise in line by line, Index rows and phase items stagger in; off under reduced motion.

- [ ] **Step 1: Write failing tests:** at the "All of it" state, `#liftRead` contains "All of it"; after scrolling back up it shows "▲"; at a 900px width `#lift` is hidden; **Review Focus 1:** `deep link lands in the right state` → `goto("/#contact")`, and after settling, `#contact h2` is in the viewport, `document.elementFromPoint` at its centre is inside `#contact`, and `#liftRead` contains "Contact"; then reload at 33% of `#build`'s pinned scroll distance (t ≈ 3.5, so k = 2), and `aria-current` sits on "Model the data".
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the whole suite on both projects (`npm run test:e2e`). Expected: all green, and no test references a removed section.
- [ ] **Step 5:** Commit: `git commit -m "Add the scroll marker and shared entrances, retire old motion"`

### Task 12: Performance and accessibility check

**Files:**
- Modify: only what the checks below find.

- [ ] **Step 1:** On `copy-refresh`, record the baseline Lighthouse (desktop) LCP for `/`, then return to `strata-redesign`. Run `npm run build && npx next start -p 3100` and Lighthouse on `/`. Expected: performance ≥ 90, LCP no worse than the baseline.
- [ ] **Step 2:** In Chrome DevTools Performance with 4× CPU slowdown, scroll through the career and process scenes. Expected: no long tasks > 50 ms while scrubbing; only transform and opacity animate (no layout in the flame chart).
- [ ] **Step 3:** The `no horizontal overflow` test passes at 320, 375, 768, 1024 and 1920 widths. Also check 390 by hand: no clipped text in the two laptop scenes.
- [ ] **Step 4:** Keyboard-only pass from the top to the footer: every control is reachable in order with a visible focus ring. VoiceOver pass on `/` and on one case study: the canvases are silent and headings read in order.
- [ ] **Step 5:** Commit the fixes: `git commit -m "Fix performance and accessibility findings"`, and report the numbers to Arsene.
