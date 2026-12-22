# Teriparatide Scroll Story Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public, single-page scroll story that explains teriparatide to non-science employees through Meera's story, with two 3D moments and one interactive timing dial.

**Architecture:** Static site, no build step. `index.html` holds every scene as a `<section class="scene" data-scene="N">`. Plain ES modules each own one job: scroll choreography (GSAP ScrollTrigger), the 3D molecule, the 3D lattice and the dial's pure model. The pure model is unit-tested in Node; scenes are checked with headless-Chrome screenshots at desktop and mobile sizes.

**Tech Stack:** HTML/CSS, vanilla ES modules, GSAP 3 + ScrollTrigger (CDN), Three.js r160+ (CDN via importmap), Node 24 `node:test` for the model, Chrome headless for screenshots, Vercel for hosting.

**Spec:** `studio5b/design.md` (v3)

## Global Constraints
- Audience: non-science employees. Everyday word first; at most 3 science words (osteoporosis, osteoblast/osteoclast, plus the drug name). No "receptor", "anabolic", "half-life", "trabecular".
- Never write "cure" or "regrow"; outcome copy: "Helps build new bone and lowers the chance of fractures". No dosing advice beyond "once a day, small injection under the skin of the thigh or belly, from a pen".
- Facts: 84-amino-acid hormone, teriparatide = first 34; made by programmed bacteria (E. coli); gone from blood within about 3 hours; continuous high level favours breakdown, daily pulse favours builders.
- Colours: builders `#14a38b`, demolition `#d6336c`, messenger `#f2b705`, bone `#eef2f5`, ink `#16213e`.
- Type: display "Bricolage Grotesque", body "Atkinson Hyperlegible" (Google Fonts).
- Footer must state: sources, "Simplified for a general audience; not medical advice", "Meera is a fictional character", AI use.
- Scroll is reversible; `prefers-reduced-motion` gives stills; no scroll-jacking that traps the reader.
- Deploy only after the user's explicit yes.

## Review Focus
1. No WebGL (old laptop / blocked GPU): both 3D scenes must show a 2D SVG fallback, story still readable.
2. Phone width 375 px: no text overlaps art, no horizontal scroll, 3D at lower pixel ratio.
3. Reader scrolls fast past the dial: dial scene must not trap them; default state still tells the takeaway.
4. Reduced motion on: every scene visible as a static frame with its text.
5. Keyboard only: toggle, play and day scrubber reachable and usable, visible focus.

---

### Task 1: Dial model (pure logic)

**Files:** Create `studio5b/site/js/model.js`, Test `studio5b/test/model.test.mjs`

**Interfaces:**
- Produces: `hormoneLevel(mode: 'constant'|'pulse', hour: number) -> number` (0..1); `simulate(mode, days: number) -> {hour:number, level:number, bone:number}[]` sampled hourly, `bone` starting at 1.0.

- [ ] Step 1: Write tests: `hormoneLevel('constant', h)` equals 0.8 for every h; `hormoneLevel('pulse', 1)` > 0.7 and `hormoneLevel('pulse', 4)` < 0.05 (spike fades within ~3 h); `simulate('pulse',7).at(-1).bone > 1.05`; `simulate('constant',7).at(-1).bone < 0.95`; length of `simulate(m,7)` is 169.
- [ ] Step 2: Run `node --test studio5b/test` → FAIL (module missing).
- [ ] Step 3: Implement. Pulse = peak 1.0 at hour 1 of each day, exponential decay (≈1 h half-time). Per hour: builders gain `0.012*level` only while level is rising/recent (pulse), demolition `0.010*level` scaled up ×1.6 when level has been high for >6 h straight. Tune constants until tests pass; this is an illustrative model, labelled "simplified" in the UI.
- [ ] Step 4: Run `node --test studio5b/test` → PASS.

### Task 2: Page shell, styles, story copy

**Files:** Create `studio5b/site/index.html`, `studio5b/site/css/style.css`

**Interfaces:** Produces section ids `#s0`…`#s8` and `#footer`; each scene has `.scene-art` (visual) and `.beat` elements (one line of copy each) that later tasks animate. Dial controls: `#dial-toggle` (button, `aria-pressed`), `#dial-play`, `#dial-day` (range 0–7), `#dial-chart` (svg), `#dial-meter`. 3D mounts: `#molecule-3d`, `#lattice-3d`, each with a sibling `.fallback-svg`.

- [ ] Step 1: Write all scene copy from the spec into the HTML (Scenes 0–8 and footer with source links: FDA label 2026 PDF, PMC9465003, UniProt P01270).
- [ ] Step 2: CSS: tokens from Global Constraints, fluid type scale, scene layout (art + text column on desktop, stacked on mobile), focus styles, reduced-motion stills.
- [ ] Step 3: Verify: headless Chrome screenshot at 1440×900 and 375×812 of the full page (`chrome --headless --screenshot --window-size=...`); no overflow (`document.documentElement.scrollWidth <= innerWidth` via browser pane).

### Task 3: SVG illustrations

**Files:** Create `studio5b/site/js/art.js` (exports functions that inject SVG into each `.scene-art`)

**Interfaces:** Produces `drawMeera(el, pose: 'stairs'|'fallen'|'kitchen'|'climb')`, `drawBoneCompare(el)`, `drawSite(el)` (mesh + crew dots with classes `.crew-build`, `.crew-demo`, `.strut`), `drawDoseJourney(el)` (path `#dose-path`, dot `#dose-dot`, clock `#dose-clock`), and fallback drawings for the two 3D mounts.

- [ ] Step 1: Implement drawings, flat vector, palette only, Meera simple and faceless-friendly, consistent across poses.
- [ ] Step 2: Verify screenshots of scenes 0, 1, 3, 6, 8 read clearly at both sizes.

### Task 4: Scroll choreography

**Files:** Create `studio5b/site/js/story.js`

**Interfaces:** Consumes Task 2 ids/classes and Task 3 elements. Produces `initStory()`.

- [ ] Step 1: Implement ScrollTrigger timelines: beats reveal per scroll; Scene 2 dive (scale/clip zoom wrist → mesh) as the showpiece; Scene 3 struts thin; Scene 6 dot travels `#dose-path` and clock to "gone in a few hours"; Scene 8 mesh densifies. All scrubbed (reversible). Skip timelines when reduced motion is on.
- [ ] Step 2: Verify in browser pane: scroll through, screenshot mid-dive and mid-journey; scroll back rewinds.

### Task 5: 3D molecule (Scene 4)

**Files:** Create `studio5b/site/js/molecule3d.js`

**Interfaces:** Produces `initMolecule(mount: HTMLElement) -> {setProgress(p:number):void}`; on no WebGL returns `null` and the fallback SVG stays.

- [ ] Step 1: 84 spheres along a helix-ish curve, first 34 light up to messenger gold as `p` goes 0→1, gentle rotation; render only while in view; pixel ratio ≤1.5 on mobile.
- [ ] Step 2: Verify screenshot; verify fallback by forcing `initMolecule` without WebGL (query `?nowebgl`).

### Task 6: 3D lattice + dial (Scene 5)

**Files:** Create `studio5b/site/js/lattice3d.js`, `studio5b/site/js/dial.js`

**Interfaces:** Consumes `simulate`/`hormoneLevel` (Task 1). `initLattice(mount) -> {setBone(b:number):void}` (strut radius ∝ b, crumbling struts fade below 0.95). `initDial({lattice})` wires `#dial-toggle` (labels "Always on" / "Quick daily nudge"), `#dial-play`, `#dial-day`, draws chart into `#dial-chart`, tilts `#dial-meter`.

- [ ] Step 1: Implement; default mode "Quick daily nudge" at day 7 so a reader who scrolls past still sees the takeaway line.
- [ ] Step 2: Verify: toggle via keyboard (Tab, Enter), scrubber via arrow keys; screenshot both modes; fallback with `?nowebgl` shows 2D lattice driven by the same `setBone`.

### Task 7: Full check, backup PDF, deploy

**Files:** Create `studio5b/site/vercel.json` (none needed unless headers), `studio5b/out/` screenshots.

- [ ] Step 1: Run all five Review Focus checks; fix.
- [ ] Step 2: Copy audit against Global Constraints (grep for banned words: cure, regrow, receptor, anabolic, half-life).
- [ ] Step 3: Export key-frames PDF via headless Chrome `--print-to-pdf`.
- [ ] Step 4: Ask user for yes; deploy to Vercel; open the public URL in a signed-out tab to confirm.
- [ ] Step 5: Draft the one-page process note PDF (`SaiRajasreeKasturi_Teriparatide_Studio5b_ProcessNote.pdf`) for the user to edit.
