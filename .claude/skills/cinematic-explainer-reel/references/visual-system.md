# Visual system

One design language across three registers. The registers change, but the base navy, typography, chips and colour semantics never do. That constancy is what makes the 3D↔2D mixing feel premium.

## 1. Tokens

```ts
// src/kit/cine/tokens.ts
export const C = {
  base:     "#0E1A2E", // navy base: every register fades through this
  baseDeep: "#08111F",
  grid:     "rgba(120,160,220,0.08)",
  panel:    "rgba(14,26,46,0.78)",   // glass HUD fill (+ backdrop blur 12px)
  stroke:   "rgba(150,190,255,0.28)",
  text:     "#F2F5FA",
  dim:      "#8FA3BF",
  cyan:     "#4FE3F0", // system / data lines / line-art figures
  amber:    "#F5C542", // the concept: term cards, kickers, TUM/YOU, series number
  green:    "#3DDC97", // success / confirmed / free
  red:      "#F0506E", // problem / failure / painful number
  ink:      "#141414", // 2D story outline colour
};
export const FONT = {
  mono:  "'JetBrains Mono', monospace",   // header, kickers, HUD labels, wide tracking 0.18em
  chip:  "'Barlow Condensed', sans-serif",// keyword chips, 700, uppercase
  ui:    "'Inter', sans-serif",           // term-card title, bubbles, sign-off (600/700)
};
```

Fonts: download the OFL TTFs (JetBrains Mono, Barlow Condensed 600/700, Inter 400/600/700) into `public/fonts/` with their OFL licence files, and load them once in `src/kit/cine/fonts.ts` with `new FontFace(...)` + `delayRender/continueRender` (`@remotion/fonts` is not installed; if you add it, pin it to the same version as `remotion`). Never rely on system fonts. `evolvePath` comes from `@remotion/paths`, which is already installed.

The safe zone at 1080×1920: keep text inside x 60–1020 and y 170–1500. The bottom 420 px is covered by Instagram UI.

## 2. Components (`src/kit/cine/`)

Build them on the first reel and reuse them afterwards. Every component takes `start` (frame) from `cues.json`.

| Component | Spec |
|---|---|
| `CineHeader` | y = 72. Left: the series name only, e.g. `HOW IT WORKS` (from `series.json`; no EP number, the user's choice), mono 26 px, tracking 0.18em, text colour `dim`. Right: the brand `<Watermark/>` from `src/kit/Watermark.tsx`, used as is (60SecStack stack logo + @60secstack pill, same as in all other reels; never restyled). Behind it, a top gradient from `base` at 70% to transparent over 220 px. Always on. |
| `Chip` | Barlow Condensed 700 uppercase, 44 px, padding 10/20, radius 10, `base` fill + 1.5 px `stroke`. Variants: `neutral` (white text), `good` (green fill, dark text), `bad` (red fill, white text), `concept` (amber outline + amber text). In: scale 0.6→1 with spring (damping 14) + fade, 8 frames. Out: fade 6 frames. Can be anchored to a 3D point (project to screen each frame) or placed in 2D. Max 2 on screen. |
| `TermCard` | ("This is called") `THIS IS CALLED` mono 18 px amber, tracking 0.3em; term in Inter 700 64 px white; optional subtitle Inter 500 26 px `dim`. Box: `panel` fill, 2 px amber border, radius 14, soft amber glow. In: rise 24 px + fade, 10 frames. Hold about 1.5 s (`hold={44}`, ≈1.9 s on screen with fades); the user found 3 s+ too long. Position: lower-middle (y ≈ 1180) or upper (y ≈ 260) away from the action. |
| `Kicker` | `—— THE HARD QUESTION`, mono 24 px amber, tracking 0.22em, at x 60 / y 190. Typewriter-in at 2 frames/char. Stays for the whole section. English only. |
| `TimeTag` | `RAAT · 11:48 PM` chip with amber outline, top-left under the header. |
| `ContextTag` | e.g. `PEHLE`: a persistent amber-outline chip bottom-left (y ≈ 1420) for a flashback stretch. |
| `HudPanel` | Glass card: `panel` + blur 12 + 1.5 px stroke, radius 18, mono 20 px uppercase headings. Children: rows, tickers (`useCountUp`), state pills. Numbers tick with an ease-out; failure rows flash red twice. |
| `Bubble` | White rounded bubble (radius 28) with a tail, Inter 600 40 px dark text. Used for inner thoughts and the CTA. |
| `InterviewCard` | A video-call window `Company · Role · Interview` whose question types in at 1.5 chars/frame. Once per reel. |
| `StateFlow` | Pill boxes connected by arrows (WL → RAC → CNF). The active node glows; the arrow draws with `evolvePath`. |
| `SignOff` | **Retired (2026-11-29)**: reels end on the payoff and loop; keep the component only for old reels. |

Colour semantics are strict. Green, red and amber carry meaning, so never use them decoratively.

## 3. Register W: 3D world (`@remotion/three`)

**Look options.** Pick one per reel to match the story world:

| Look | When | Recipe |
|---|---|---|
| `sim-day` | Outdoor/physical systems (rail, roads, logistics) | Sky gradient `#9CC7F0 → #EAF3FB`, warm key light + hemisphere light, flat-shaded low-poly (`MeshStandardMaterial`, roughness 0.9, `flatShading`), soft contact shadows, slight fog. Fields as flat tinted quads. |
| `night-blueprint` | Abstract or infra systems (servers, booking, networks) | `base` background, objects in navy with `cyan` edge lines (`EdgesGeometry` + `LineBasicMaterial`, 40% opacity), one or two warm emissive accents (the "your" object glows amber), fog to `base`. |
| `pcb-city` | Inside a device (RAM, CPU, storage) | Dark PCB plane with gold trace lines (emissive `#E0B050`), chips as low-poly blocks, bloom (`@react-three/postprocessing`, intensity 0.6). |
| `interior-warm` | Buildings, offices, homes | Cutaway section rooms, warm practical lights, cool blue night outside windows. |

**Camera:** one continuous spline per scene using `CatmullRomCurve3` + `interpolate` with `Easing.inOut(Easing.cubic)`, plus a slow constant drift so the camera is never fully still. Shot grammar used by the references:

- **POV opening** (hands on the train door, hand holding the phone): instant "you are here". Reuse it as the final shot so the reel loops.
- **Top-down reveal** that pulls back from the object to the whole system (fields + track + station).
- **Follow the object** (camera rides behind the parcel/train/goli).
- **Push-in through** a surface (screen/window/chip) into the next scene or register.

**Highlighting in 3D:** tint a region of the ground (a translucent coloured quad over a track block), a pulsing outline on the "your" object, chips pinned to 3D points, a moving glowing path (`Line` from drei, draw-on).

**Assets:** build simple props in code (low-poly is the style, so boxes, cylinders and extrusions get you far). For hero props (train, phone in hand, character), check `public/models/index.json` first, then a CC0 source (Poly Pizza, Kenney, Quaternius), and record the credit in `public/models/CREDITS.md`. Characters stay simple and faceless-ish, like the references.

## 4. Register S: 2D story

**What:** flat cartoon stills with bold outlines, animated in Remotion. AI image generation is the source.

**Style lock** (paste into every prompt, never vary it):

```
flat 2D cartoon illustration, bold clean black outlines (3px), flat cel colours with one soft shadow tone,
muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542),
Indian everyday characters, slightly exaggerated expressive faces, simple backgrounds, no text, no logos,
vertical 9:16 composition, subject in the middle third, clean negative space at the top 15% for UI
```

**Character consistency:**

1. Generate a **character sheet** first (front, 3/4 and side views of each recurring character in the style lock) and get the user's OK.
2. Generate each pose as image-to-image with the sheet as the reference (the `higgsfield-generate` skill supports reference images). Keep the background identical between poses of the same scene (same prompt + reference of the previous pose) so crossfades look like motion.
3. Plan 2–4 poses per story scene (e.g. sitting sad → yawning uncle → legs stretched → surprised).
4. Save to `public/<slug>/story/<scene>_<pose>.png` at 1080×1920 or larger. Images from Gemini carry a sparkle watermark: keep the originals in `story/raw/` and remove it with `scripts/gemini_mark/` (see its README).

**Animation in Remotion (`StoryPanel`):**

- A slow push-in (scale 1.00→1.06 over the shot) + a 6–10 px drift.
- Pose changes: a 6-frame crossfade *with* a 1.5% scale bump (reads as motion, not a slideshow).
- Optional parallax: split the foreground character from the background (ask for a separate transparent PNG), then move them at different speeds.
- Overlays drawn in code: chips, highlight rectangles (rounded, 3 px green/red/amber glow) around the berth/seat, a hand-drawn arrow (`evolvePath` on an SVG curve, amber, 6 px, round caps), small `?` and `!` pops.
- Lighting tie-in: a navy vignette at 35% so stills sit in the same colour world as W and D.

## 5. Register D: 2D diagram / HUD

- Background: `base` + 60 px grid lines (`grid` colour) with a faint radial lift in the centre and a slow 2 px/s grid drift.
- **Line-art people/objects:** cyan stroke (3 px), no fill, drawn as SVG paths. Ask the image model for "single-weight line art, white strokes on black, no fill" and convert it to SVG (potrace), or draw simple ones directly.
- Queues/lists animate by *moving* items (spring x), never by re-rendering. When an item leaves, it fades to 30%, gets a red `CANCELLED` chip, then slides out, and the rest step forward one slot.
- Timelines: a horizontal axis with mono tick labels, a marker that slides to an event, and a bracket that draws to show the gap (`~10 ghante pehle`).
- Big numbers: Inter 700 mono-digits, ticking with `useCountUp`. Units in a smaller weight.

## 6. Register transitions (`RegisterTransition`)

All transitions pass through `base` navy, so colour never jumps:

| Name | Frames | Use |
|---|---|---|
| `shapeMatch` | 14 | A shape in the outgoing shot (window, screen, card) scales/blurs into the incoming panel of the same shape. S/W → D. |
| `pushThrough` | 18 | The camera dollies into a surface, which whites/blurs out (motion blur 8 px), and the incoming register starts zoomed 108%→100%. W → W, W → D. |
| `blurDissolve` | 10–12 | Gaussian blur 0→14 px out, 14→0 px in, with crossfade. The default. |
| `overlayTakeover` | 20 | D elements appear on top of W/S, then the background dims to `base` and D owns the frame. The reverse brings W back behind D. |
| `hardCut` | 0 | Only inside an action run in W (e.g. the train → signal → crossing sequence). |

Schedule transitions on beat boundaries from `cues.json` (`beats`). The incoming shot starts 4–6 frames *before* the first word of the beat, so the picture leads the voice.

## 7. Pacing rules

- Something on screen changes every **≤ 2.5 s**: a camera move phase, a chip, a pose, a number tick.
- A new *shot or register* every **6–8 s** on average.
- A chip lands **on the first frame of its word** (cue time minus 2 frames, so it is readable as the word lands).
- Term cards stay ≈1.9 s on screen (`hold={44}`) and never share the screen with more than one chip.
- The ending: the payoff/dilemma is the last spoken line; any CTA is on-screen text over it (amber `Chip`/card, ≥ 2 s); then a quick (6–8 frame) cut back to the frame-0 shot so the reel loops. No sign-off, no spoken CTA, no end card. If a pause is needed before the final line, ≈0.5–0.7 s, never a rushed 0.25 s cut (user, 2026-11-28/29).
- **Frame 0–3 s (hard rule, see script-formula §1a):** a moving shot (3D/animated, never a still story image), a big hook-text headline (2–6 words, Inter 800, top third, ~2.5 s) and the claim spoken in sentence 1. Story stills only after ~4 s.
- The last 0.5 s = the frame-0 shot (same framing and headline state) → seamless loop.
