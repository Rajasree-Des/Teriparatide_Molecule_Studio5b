# Studio 5b: Teriparatide scroll story (design v3)

## Intent
A shortlisting assignment for Dr. Reddy's (design intern). The audience is **employees in non-science roles**. The deliverable is a public website that opens without sign-in. Instead of a page of sections, it's **one continuous visual story the reader scrolls through like a short film**. The five things the brief requires appear as moments in the plot. Bold motion and some 3D, but the science must stay simple and accurate, since both are scored.

**The one sentence the reader should remember:**
"Teriparatide is a copy of part of a natural hormone. Taken as a quick daily dose, it tells the bone builders to work harder, so weak bones get stronger."

## Goals / non-goals / anti-goals
- Goals: a story that feels like an experience; every required point covered clearly; one moment the reader *does* (the timing dial); smooth on an office laptop and a phone.
- Non-goals: medical advice, dosing guidance, every indication.
- Anti-goals: spectacle that hides the science; overstated claims ("cures", "regrows bones"); jargon; anything that breaks on a phone; a stutter-heavy 3D world.

## Approaches
- Storyline: (1) follow Meera, (2) follow one dose, (3) **both nested (CHOSEN by the user)**: Meera frames the start and end, and her daily dose's journey is the core.
- Medium: full 3D world (rejected: too risky in about 15 hours and stutters on office laptops), flat scroll animation only (safe but less striking), **mix of flat and 3D (CHOSEN by the user)**: scroll-driven 2D illustrated scenes plus two real 3D moments.

## Writing rules (for this audience)
- Everyday word first, science word once in brackets: "bone builders (osteoblasts)".
- At most 3 science words: osteoporosis, osteoblast and osteoclast, plus the drug name.
- Short lines (1-2 sentences per beat); text appears one beat at a time as you scroll.
- One metaphor throughout: **bone is a building site with two crews**.
- Never overstate. A small "simplified picture" note wherever we compress time or scale.
- Meera is a fictional character, and the page says so in the footer.

## The story, scene by scene
Brief coverage is marked [WHAT IT IS], [TREATS], [HOW IT WORKS], [HOW TAKEN], [INSIGHT].

**Scene 0, title.** Meera at the bottom of a staircase. Title: "Meera's bones are being rebuilt every day. Lately, the builders are losing." Scroll cue.

**Scene 1, the fall [TREATS].** Meera, 67, misses a step and breaks her wrist. Her doctor names it: osteoporosis. A split view of healthy bone (dense mesh) vs hers (porous, like a sponge). "A small fall shouldn't break a bone. In osteoporosis, it can."

**Scene 2, the dive.** A scroll-driven camera zoom: wrist, then bone, then the inner mesh. This becomes the building site.

**Scene 3, the two crews.** Builders (teal) lay down new bone and demolition (magenta) clears old bone. Healthy means balanced. In Meera, demolition is winning, and we watch the mesh thin.

**Scene 4, meet the messenger [WHAT IT IS] (3D moment 1).** The body has a messenger that talks to both crews: parathyroid hormone, a chain of 84 beads (amino acids). A **3D bead chain** spins into view, and the first 34 beads light up. "Teriparatide copies just these 34, the part that does the job. It's a protein chain, not a typical pill chemical, made by specially programmed bacteria."

**Scene 5, the paradox [HOW IT WORKS] (3D moment 2, the interactive hero).** "Wait: her body already makes this messenger. So how can more of it help?" The scroll pauses. A **3D bone lattice** sits beside a 7-day chart of messenger levels. The reader flips a toggle:
- **"Always on":** the level stays high, demolition speeds up, and the lattice struts crumble.
- **"Quick daily nudge":** a sharp spike each day that fades within hours. The builders get the bigger push and the struts thicken.
The reader can press play or drag through the days, and a balance meter tilts. Takeaway: "Same messenger. Different timing. Opposite result." Note: "Simplified: real change takes months." The scroll continues once the reader has tried it (or after a nudge, so no one gets stuck).

**Scene 6, the daily dose's journey [HOW TAKEN].** We pull back out to Meera's kitchen. Once a day, a small pen injection under the skin of the thigh or belly. We follow the dose along a flowing path: skin, blood, bone, a nudge to the builders, then it fades. A clock ticks to "gone in a few hours". "The quick visit *is* the signal."

**Scene 7, what makes it different [INSIGHT].** Two cards fly in on the building site. (1) "Most bone medicines slow the demolition crew. Teriparatide boosts the builders." (2) "The same messenger can build bone or break it; the difference is timing." (A discovery-history insight only if a reliable source is found.)

**Scene 8, months later.** Meera climbs the same staircase. The mesh behind her is denser. "Helps build new bone and lowers the chance of fractures." Then the one-sentence summary card.

**Footer.** Sources (FDA Forteo label 2026, a PMC review, a UniProt/PubChem sequence page), "Simplified for a general audience; not medical advice", "Meera is fictional", the AI-use note and credits.

## Look and motion
- **Illustration style:** flat vector, hand-built in code (SVG), with a limited palette and soft grain. Meera drawn as a simple, warm, faceless-friendly figure so she stays consistent across scenes (no AI images, which can't hold a consistent character or accurate science).
- **Colour carries meaning throughout:** builders teal, demolition magenta, messenger gold, bone a cool off-white, ink a deep blue. Never the cream/terracotta or black/neon defaults.
- **Type:** a characterful display grotesque for story lines and Atkinson Hyperlegible for body text.
- **Motion:** scroll-linked and reversible (scrolling back rewinds). One showpiece transition (the dive into bone) and one showpiece interaction (the dial); everything else is calm.
- **Reduced motion:** scenes become stills with fades; the dial still works.

## Build
- A static site: HTML, CSS and vanilla JS. **GSAP + ScrollTrigger** for scroll scenes and **Three.js** for the two 3D moments, both from a CDN. No build step.
- 3D is procedural (spheres for beads, cylinders for struts). No downloaded models. It renders only when on screen, with a 2D fallback if WebGL is unavailable.
- Performance target: smooth on a mid-range laptop and a recent phone; total size small.
- Accessibility: keyboard-operable dial and play controls, visible focus, a text summary of each animated scene for screen readers.
- Hosting: Vercel, as a public URL with no sign-in. **Deployed only after the user says yes.** A backup PDF of key frames.

## Tools available and how they're used
- **Claude (this session):** research checks, story and copy drafts, all code, the SVG illustrations and the 3D, plus the process note draft.
- **Gemini Pro / ChatGPT Go (optional):** a second-opinion accuracy check of the final copy, and a "read this as a non-science employee" test. A real human test reader is still preferred.
- **The user:** final say on wording, colours and one layout choice; the test-reader session; writing the process note in her voice.
- All of this is stated honestly in the AI-use section of the process note.

## Deliverables (due Wed 23 Dec, 2:00 PM; send by 12:30)
- Live link
- SaiRajasreeKasturi_Teriparatide_Studio5b_ProcessNote.pdf (one page)
- Backup key-frames PDF

## Risks and fallbacks
- Running out of time: build scenes in story order, so a version is always complete. 3D moments degrade to 2D if they misbehave.
- Phone performance: lower the 3D detail on small screens.
- Accuracy: no science line ships unless it traces to a source.

## Left to the builder
Exact copy wording, scene timings, illustration details and 3D materials.
