---
name: pixel-sim-reel
description: End-to-end flow for a 24–36s vertical (1080x1920) NO-VOICEOVER 8-bit "simulation" tech reel in Remotion — pixel-art hero object, a time dial (REAL SPEED → SLOW-MO / FAST-FORWARD / exponential counter → back to real speed), typewriter Hinglish caption chips, a game HUD, and a generated chiptune soundtrack where every on-screen event has its own sound. Asks for a topic, picks the time-dial mode, writes a beat-table script for approval, builds a shared timeline → chiptune score → reel, shows stills for a go-ahead, renders, and makes the publish kit (cover.png, caption.txt, youtube.txt). Use when the user asks for a sim reel, a pixel/8-bit/gamified reel, a no-voiceover reel, or "a reel like 8bitengineering / the OTP reel".
---

# Pixel Sim Reel (no voiceover)

A reel that *plays like a game level*: the viewer sees a process too fast (or too slow, or too
big) to follow, the time dial brings it to a watchable speed, numbered questions explain it, and
it ends at full speed with a payoff. There is no voiceover — the soundtrack is a chiptune bed plus
one sound per simulated event, generated from the same timeline as the visuals.

**Worked example (copy its structure):** the OTP pilot —
`src/reels/otp-crack/timeline.ts` (timing) · `scripts/chiptune/otp-crack-score.ts` (sound) ·
`src/reels/OtpCrackReel.tsx` (visuals) · `src/reels/sim-covers.json` (cover) ·
`renders/otp-crack/{caption,youtube}.txt`.

Why the format works and how the references do captions: `references/reference-reels.md` — read
it before writing the first script for a new topic.

## Ground rules (from the user)

- **This format stands on its own.** Do not bring in conventions from `hinglish-explainer-reel` /
  `hinglish-3d-reel`: no voiceover script, no engagement script styles / A-B versions, no
  `StylishCaptions`, `Header`, `SceneHeader`, `StageTracker`, no Outro. Build from the reference
  reels and the `src/kit/sim/` kit.
- **No comment ask** unless the topic genuinely needs one. A light share line in the caption text
  is fine.
- **Captions are Hinglish, ALL CAPS** (Roman script).
- **Music is generated chiptune** (the user approved how it sounds — keep the synth and style).
- **Branding stays:** the `@60secstack` `Watermark` at top-right (top 36, right 36).
- **Publish kit = cover.png + caption.txt + youtube.txt.** No grid.png for these reels.

## Project layout (per reel, `<slug>` kebab-case, `<ReelId>` PascalCase + `Reel`)

| What | Where |
|---|---|
| Timing (single source of truth) | `src/reels/<slug>/timeline.ts` |
| Visuals | `src/reels/<ReelId>.tsx`, registered in `src/Root.tsx` |
| Soundtrack score | `scripts/chiptune/<slug>-score.ts` → `public/<slug>/soundtrack.mp3` |
| Cover spec | `src/reels/sim-covers.json` |
| Outputs | `renders/<slug>.mp4`, `renders/<slug>/{cover.png,caption.txt,youtube.txt}` |
| Kit (shared) | `src/kit/sim/` (pixel.tsx, PixelCaption.tsx, SpeedHud.tsx, SimCover.tsx), `scripts/chiptune/synth.ts` |
| Fonts (OFL) | `public/fonts/PressStart2P-Regular.ttf`, `Silkscreen-{Regular,Bold}.ttf` |

## Stage 1 — Topic and time-dial mode

Ask for the topic if not given. Then check it fits: the format needs **a process with a speed or
scale** — something that repeats, races, waits or multiplies. Pick one mode (one-line reason):

| Mode | Use when | Dial labels |
|---|---|---|
| **Slow-mo** | Too fast to see (packets, payments, clock ticks, ball tracking) | `REAL SPEED → SLOWING... → 1/1000 → x10 FASTER! → REAL SPEED` |
| **Fast-forward** | Too slow to notice (refund T+1, battery ageing, SIM porting) | `▶ SLOW` for the trigger, then `⏩ DAY 1, 2, 5, 14` |
| **Exponential counter** | Something multiplies (brute force, viral forwards, botnets, compound growth) | `1 GUESS/SEC → x1000 FASTER! → x100 FASTER!` + a climbing counter |

If the topic has no such process (a definition, a policy, a history), say so and suggest the
`hinglish-explainer-reel` or `hinglish-3d-reel` skill instead.

## Stage 2 — Beat-table script (ask for approval)

Deliver ONE version as a table: **Time · Speed label · Caption · Picture and sound.** Rules:

- **24–36 s.** 0–3 s is the hook at REAL SPEED: a question chip + the big number, the hero object
  already moving at full speed.
- **3–5 numbered questions** as "levels" (badge ① ② ③ ④), each answered by the simulation.
- **Captions** follow the references (details in `references/reference-reels.md`): 1–2 lines,
  ≤ ~22 characters per line, held 2.5–5 s, ~0.2–0.4 s gap between chips, the key number or word
  on the accent line. Short enough to read without a voice.
- **Every number must be real.** Show the arithmetic under the table (e.g. "10,00,000 ÷ 1000/s =
  16.7 min"). Where facts vary (bank limits, expiry times), keep the chip general and say so.
- **A sensory climax** near the end (full speed / freeze-then-slam / explosion / payoff reveal),
  then a **loop tail**: the last ~0.4 s snaps back to the hook visuals so the replay is seamless.
- List the look (pixel 2D, 60SecStack palette) and the sound idea per beat in the table.

Ask: "Does this script work?" Build only after a yes.

## Stage 3 — Timeline (`src/reels/<slug>/timeline.ts`)

Copy the shape of `src/reels/otp-crack/timeline.ts`:
`FPS`, `DURATION_S/DURATION`, a `T` object of beat times (seconds), `PHASES` (id, from, to, rate,
label, icon, optional `flash` like `"x1000 FASTER!"`), the simulation maths as pure functions of
`t` (e.g. `guessesAt(t)`), event-time arrays (guesses, ring bursts…), `CAPTIONS`, `TYPE_CPS` and
`captionCharTimes()`.

Hard constraints (Node reads this file with `--experimental-strip-types`):
- **No imports.** Erasable TypeScript only — no `enum`, no `namespace`, no parameter properties.
- Times in **seconds**; components convert with `frame / FPS`.

## Stage 4 — Soundtrack (`scripts/chiptune/<slug>-score.ts`)

Copy `otp-crack-score.ts`. It imports `./synth.ts` and `../../src/reels/<slug>/timeline.ts`
(with the `.ts` extension). Three layers:

1. **Bed** — `bed(mix, { from, to, bpm, drums, hats, bass, arp, level, transpose })` per phase. The
   tempo follows the dial: hook ~150 bpm full; slow-mo ~76 bpm sparse (bass + hats); each speed-up
   faster (128 → 168, transpose +2 for the last); dark slow pulse for a blocked/fail state; the
   loop tail = the hook bed again.
2. **Simulation sounds** — one sound per event, from the timeline arrays: key blip per slow guess,
   a low buzz for failure, `chatter()` for fast streams (rate and pitch ramp with the dial),
   decelerating chatter + tape-stop sweep for SLOWING.
3. **Accents** — noise whoosh + 4-note power-up arpeggio on every `xN FASTER!`, a riser into the
   climax, **`mix.silence()` for ~0.35 s right before the slam**, impact (triangle drop + noise +
   dissonant squares), ticks for countdowns, quiet typewriter ticks for every caption character.

Generate with `npm run sim-audio -- <slug>` (writes `public/<slug>/soundtrack.mp3`, loudness
normalised to -14 LUFS). Check it with a spectrogram:
`ffmpeg -i public/<slug>/soundtrack.mp3 -lavfi "showspectrumpic=s=1600x300:legend=1:scale=log" out/<slug>-spec.png`
— silence gaps, speed-up whooshes and blip spacing should be visible where the timeline says.

## Stage 5 — Reel component (`src/reels/<ReelId>.tsx`)

Copy `OtpCrackReel.tsx`. Every visual is a pure function of `t = frame / FPS` and the timeline.
Kit (`src/kit/sim/`):

| Piece | Use |
|---|---|
| `usePixelFonts()` | First line of the component — blocks rendering until the pixel fonts load. |
| `PX`, `FONT`, `crisp` | Palette (navy + cyan/teal/emerald, red for fail, yellow for tags), fonts (`FONT.title` = Press Start 2P, `FONT.hud` = Silkscreen), crisp text style. |
| `PixelBox` | Chunky bordered box with stepped corners. |
| `PixelCanvas` + `fill` / `box` | Low-res canvas scaled with hard pixels; draw the hero object in whole logical pixels. |
| `SimBackground`, `Scanlines` | Navy dot-grid backdrop (optional tint) and CRT scanlines on top. |
| `SpeedHud` | Speed label (red flash when `flash` is set), 12-bar rate meter, counter with dim leading zeros. Top 118. |
| `PixelCaptions` | Typewriter chips from `CAPTIONS` (`cps={TYPE_CPS}`), numbered badge, accent line. Top 236. |
| `SimCover` | The cover (see Stage 8). |

Layout bands (1080x1920): watermark y 36 · HUD 118–190 · caption chip 236–~450 · hero object
~440–1170 · secondary visual (grid, chart, bubbles) ~1180–1660 · **keep y > 1660 clear**
(Instagram's caption/buttons overlay).

Visual rules learned on the pilot:
- **Something must visibly change every second.** If a phase's real numbers barely move a
  visual, **zoom the visual's scale for that phase** (OTP: 100 codes → first 10,000 → all 10 lakh,
  each zoom with a 2-frame white flash) instead of faking numbers.
- **One value drives every readout** of the same quantity (grid %, phone bar, HUD counter) — the
  pilot first showed 100% on the grid and 10% on the phone because they used different formulas.
- **Whole-pixel scales only:** art pixels must map to an integer number of output px (canvas
  scale 5 × CSS zoom 1.2 = 6 px is fine; 4.5 is not).
- **Pixel fonts lack symbols:** no emoji, `▶ ‖ ✗ ₹ ▮` in text. Draw icons with CSS/canvas
  (`SpeedHud` does ▶ ‖ ■), write `X`, `RS`.
- Shakes and pops move in whole steps (±10 px, 2-frame toggles); pops are 2-step scales (0.9 → 1).
- Reels take `hideCaptions?: boolean` (for the cover background) and are registered as
  `<Composition id="<ReelId>" component={…} durationInFrames={DURATION} defaultProps={{ hideCaptions: false }} {...REEL} />`.

## Stage 6 — Preview gate

1. `npx tsc --noEmit` and `npx eslint src/reels/<ReelId>.tsx src/kit/sim src/reels/<slug>`.
2. `npm run still -- <ReelId> <slug> <frames…>` at every beat (hook, each phase, the flash frames,
   climax, payoff), tile them with ffmpeg `xstack`/`hstack`, and **look at them**: overlapping
   labels, clipped text, empty-looking phases, readouts that disagree.
3. Show the user the stills sheet + say what each beat does, and ask for a go-ahead.

## Stage 7 — Render and verify

`npm run render -- <ReelId> <slug>` → `renders/<slug>.mp4`. Then:
`ffprobe` (duration, 1080x1920, audio stream), a 24-frame sheet of the MP4
(`fps=24/<dur>,scale=300:-1,tile=8x3`) to confirm every beat, and loudness
(`ffmpeg -i … -af ebur128 -f null -` → about -14 LUFS). Say plainly that audio was checked by
spectrogram/loudness only, and ask the user to listen.

## Stage 8 — Publish kit (cover.png, caption.txt, youtube.txt)

1. **Cover:** add an entry to `src/reels/sim-covers.json`:
   `{ "reelId", "frame", "title": ["2 lines", "one {WORD} accented"], "sub": "KEY NUMBERS", "accent" }`.
   `frame` = the most intense moment *without* a caption needed (the background is rendered with
   captions hidden); title lines ≤ ~14 characters, ALL CAPS Hinglish; accent red for danger,
   cyan neutral, emerald solution. Run `npm run sim-publish -- <slug>` (`--refresh` after
   changing `frame`) and look at `renders/<slug>/cover.png`: title readable, nothing overlapping,
   title inside y 240–1680.
2. **`renders/<slug>/caption.txt`** (Instagram), Hinglish "tum" voice, ~600–900 characters:
   hook question on line 1 (lands before "…more"), 3–5 emoji bullets with the reel's numbers
   (exactly the reel's facts), the twist/payoff, an optional one-line share prompt (no comment
   ask), then `Follow @60secstack — har tech, sirf sixty seconds mein ⚡`, a blank line and
   **exactly 5 hashtags**: 2–3 topic tags people actually follow, 1 category (#HowItWorks…), 1
   broad (#TechExplained). Never `#HinglishTech` or other branding-only tags.
3. **`renders/<slug>/youtube.txt`**, exactly:
   ```text
   TITLE
   <≤ 70 chars: English search phrase as a question + emoji + hook, Title Case>

   DESCRIPTION
   <caption hook + bullets + payoff>
   <share line>
   Subscribe karo @60secstack — har tech, sirf sixty seconds mein ⚡

   <5–7 comma-separated search phrases>

   #shorts #<TopicTag> #<CategoryTag>
   ```
4. Report: the MP4 path, show the cover, paste the caption and YouTube title.

## Gotchas

- `tsconfig.json` has `allowImportingTsExtensions` so the score's `.ts` imports type-check.
- Node 22.17 strips types with `--experimental-strip-types`; `npm run sim-audio` passes the flag.
- The synth's noise is seeded, so regenerating the soundtrack is byte-identical unless the score
  or timeline changed.
- Caption line timing lives in two places that must agree: `PixelCaptions` (visual) and the
  timeline's `captionCharTimes()` (typing ticks). Both use: line i starts at
  `from + lineDelay[i]`, else right after the previous line finishes.
