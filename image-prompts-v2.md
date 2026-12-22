# Gemini prompts, round 2 (one per scene that still needs a picture)

Paste the STYLE block at the start of every prompt, then the scene prompt.
Generate at 1:1, save as PNG, and put each file in `C:\Users\HP\Desktop\studio5b\site\img\` with the
name shown. Tell Claude when they are in; Claude will resize and wire them.

Scenes 00 (title), 05 (timing dial) and 07 (two differences) stay coded: they are the interactive and
data-driven parts, and a still image would turn them back into an infographic.

---

## STYLE (paste first, every time)

> Soft 3D clay render, Pixar-like but calm, studio lighting. Pure black background (#05070b) that fades
> to black at every edge, subject centred with empty space around it. Colour code that must stay fixed:
> bone = warm ivory; bone-building cells = glowing teal (#2ee6c2); bone-clearing cells = glowing
> magenta-pink (#ff3d7f); the messenger hormone = warm gold (#ffc83d). Teal rim light from the left.
> No text, no labels, no arrows, no watermark, no ball-and-stick atoms, no DNA.

---

## 02 Inside: `wrist-xray.png`  (the zoom target for the fly-in)

> Close-up of an older Indian woman's wrist and hand, dusty-blue cardigan sleeve, held gently in her
> other hand. The skin is semi-transparent like a soft X-ray, so the wrist bone inside glows ivory. Up
> close, the inside of the bone shows a porous, sponge-like mesh with some thin, broken struts. A faint
> pink glow marks the break. Camera slowly pushes in toward the bone.

## 03 Two crews: `crews.png`

> Macro view of the inside of a bone: a sponge-like mesh of ivory struts. On one strut, a row of small,
> rounded teal cells sits along the surface, laying down a fresh, slightly shinier ivory layer behind
> them. On a nearby strut, one large, flattened magenta-pink cell with several bumps (it is much bigger
> than the teal cells) sits in a shallow pit it has carved into the strut. Calm, balanced, like a
> peaceful construction site at night.

(Science check: the clearing cell must be much larger than the building cells, and the building cells
sit in a row on the bone surface. Reject versions that get the sizes the other way round.)

## 03b Thinning: `crews-thinning.png`  (optional, for the last beat "demolition has been winning")

> Same bone mesh and lighting as before, but now three large magenta-pink cells are carving deep pits
> and two struts have snapped and thinned. Only one or two small teal cells are left. The mesh looks
> fragile, with big holes.

## 04 The molecule: `helix.png`  (inset next to the 3D bead necklace)

> A single smooth ribbon, coiled into a short spiral (a protein helix) with a short loose tail at each
> end, floating in black space. The ribbon is warm gold, glossy, gently glowing. Nothing else in frame:
> no side branches, no atoms, no spheres.

(This replaces Gemini_Generated_Image (6). That one has small-molecule "atoms" sticking out of the
ribbon, which isn't how a protein looks. The site would use the new one as "folded up, the 34 beads coil
into a spiral".)

## 06 The dose, last beat: `docking.png`  ("nudges the builders")

> A small glowing gold spiral ribbon (the messenger) touches the surface of a rounded teal cell that sits
> on an ivory bone strut. Where it touches, a soft gold glow spreads into the teal cell, and the cell
> starts laying a fresh ivory layer onto the strut beneath it. Close-up, shallow depth of field.

(This replaces Gemini_Generated_Image (4): same idea, but without the atoms, and the cell is teal so it
matches the builders.)

## 06 The dose, first beat: `dose-thigh.png`  (optional)

> The same older Indian woman, silver bun, dusty-blue cardigan, sitting on a chair in a calm, dim
> kitchen, pressing a slim white pen with a gold cap against the side of her thigh through a pulled-up
> trouser leg. Calm, routine expression. Teal rim light.

(Attach meera-stairs.png as a reference so she looks the same.)

---

---

# Video prompts (Gemini, Veo)

## How to make them

- In Gemini choose **Video**. Where a prompt says **Start frame**, attach that still first; that keeps
  Meera and the colours the same as the site.
- Settings: **16:9, 1080p if offered, 8 seconds, sound off** (the site plays them muted).
- Paste the VIDEO STYLE block first, then the scene prompt.
- Save each as **MP4** with the name shown, into `C:\Users\HP\Desktop\studio5b\site\img\`.
- The site plays most of these **scrubbed by scroll** (the video moves as the reader scrolls), so slow,
  smooth, single-take motion works best. No cuts, no fast moves.
- If a clip comes out wrong (wrong sizes, extra limbs, text appearing), regenerate it; don't fix it in
  editing.

## VIDEO STYLE (paste first, every time)

> Single continuous shot, no cuts, slow and smooth motion, soft 3D clay render, calm cinematic studio
> lighting, pure black background (#05070b) with the subject centred. Fixed colour code: bone = warm
> ivory; bone-building cells = glowing teal (#2ee6c2); bone-clearing cells = glowing magenta-pink
> (#ff3d7f); messenger hormone = warm gold (#ffc83d). Teal rim light from the left. No text, no
> captions, no labels, no logos, no watermark, no ball-and-stick atoms, no people other than described.

---

## V1  01 The fall: `v-fall.mp4`  (scrubbed)

**Start frame:** meera-stairs.png

> The older woman at the top of the stone steps takes one careful step down, her foot slips slightly on
> the edge, and she sits down safely on the bottom step, holding her left wrist with her right hand. A
> soft pink glow appears at the wrist. Gentle, not dramatic; no hard impact. Camera stays still.

## V2  02 Inside: `v-flyin.mp4`  (scrubbed; the showpiece transition)

**Start frame:** wrist-xray.png (make that still first)

> The camera slowly pushes in toward the glowing wrist. The skin fades to transparent, then the camera
> passes inside the ivory bone until a porous, sponge-like mesh of struts fills the whole frame. The
> last second holds still on the mesh, slowly drifting.

## V3  03 Two crews: `v-crews.mp4`  (plays as a loop)

**Start frame:** crews.png

> Inside the bone mesh. A row of small teal cells moves slowly along one strut, leaving a fresh, shinier
> ivory layer behind them. On a nearby strut, one large magenta-pink cell (much bigger than the teal
> cells) slowly carves a shallow pit into the bone. Both happen at the same calm pace. Camera drifts
> slightly. The last frame should look like the first so it loops.

## V4  03 Thinning: `v-thinning.mp4`  (scrubbed by the last beat)

**Start frame:** crews.png

> Over the shot, more large magenta-pink cells arrive and carve deeper pits while the teal cells become
> fewer. Struts thin out and two of them snap. By the end the mesh has big holes and looks fragile.
> Camera stays still.

## V5  04 The molecule: `v-molecule.mp4`  (scrubbed)

**Start frame:** helix.png

> A long, loose string of small, glossy dark-blue beads drifts in black space. A short section at one
> end of the string lights up warm gold, bead by bead, then gently separates from the rest. The dark
> string fades away, and the gold section coils into a smooth, short spiral that floats and turns
> slowly.

(Gemini can't count beads reliably, so the prompt gives no numbers. The page text says 84 and 34.)

## V6  06 The journey: `v-journey.mp4`  (scrubbed)

**Start frame:** dose-thigh.png (or pen.png)

> A tiny warm-gold glow appears just under the skin of a thigh. The camera follows it as it seeps into a
> nearby blood vessel shown as a soft, dark-red tunnel, travels along with the flow, and arrives at an
> ivory bone mesh, where it settles onto the bone surface. Smooth, continuous tracking shot.

## V7  06 Docking: `v-docking.mp4`  (scrubbed)

**Start frame:** docking.png

> A small glowing gold spiral drifts down and touches a rounded teal cell sitting on an ivory bone strut.
> A soft gold glow spreads through the teal cell, and the cell starts laying a fresh, shiny ivory layer
> onto the strut below it. Then the gold glow slowly fades away completely, but the new ivory layer
> stays. Close-up, shallow depth of field.

(The fade matters: it shows the dose is gone within hours while the building it triggered stays.)

## V8  08 Months later: `v-climb.mp4`  (plays once when the scene appears)

**Start frame:** meera-climb.png

> The older woman climbs the stone steps steadily and confidently, one step at a time, with a small,
> content smile. She does not hold the rail. Camera holds still, slightly low, so the steps rise in
> front of her.

---

## Order to make them, if time is short

1. V2 fly-in and V7 docking: these carry the science.
2. V5 molecule and V3 crews.
3. V1 fall and V8 climb.
4. V4 thinning and V6 journey.

The title (00), timing dial (05) and two-differences cards (07) stay coded and interactive.
