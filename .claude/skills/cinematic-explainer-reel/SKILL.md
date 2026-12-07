---
name: cinematic-explainer-reel
description: End-to-end flow for a premium 60–90s (hard cap 90s) vertical (1080x1920) Hinglish "how does this really work" reel in the Few Shot Studio / DevMonk style. A calm narrator walks the viewer ("tum") through an everyday frustration, the hard design question behind it, and a chain of named concepts ("Ise kehte hain X"). The picture moves between three registers (3D world in @remotion/three, 2D cartoon story stills, 2D diagram/HUD) with keyword chips and term cards only, never subtitles. Researches the facts, writes two script versions (calm investigator vs promise+DM keyword), produces an ElevenLabs-ready Devanagari script, aligns cues to the voiceover, generates story stills, builds and renders the reel, then writes the publish kit. Use when the user asks for a "Few Shot style", "cinematic", "3D + 2D mix", "system design story" or "ise kehte hain" reel, or a reel like the RAC / outer signal / lift / Amazon delivery / BGMI headshot references.
---

# Cinematic explainer reel

This skill is self-contained. Do not borrow conventions from the other reel skills in this repo. The design comes from a study of 7 top-performing reference reels:

- `references/reference-analysis.md`: what works and why, with numbers. **Read it first, every time.**
- `references/reference-transcripts.md`: all 7 voiceovers, for rhythm.
- `references/script-formula.md`: concept sheet, the two script versions, beat spine, line rules, ElevenLabs formatting.
- `references/visual-system.md`: tokens, components, the three registers, transitions, pacing.
- `references/voice-and-audio.md`: narrator, ElevenLabs settings, pace check, music, SFX, −14 LUFS master.
- `references/caption-formula.md`: Instagram caption, cover, hashtags, YouTube text.
- `scripts/cue_align.py`: strips cue markers for ElevenLabs, and aligns cues to the recorded VO.
- `series.json`: series names, episode counters, the chosen voice.

Standing brand rules: the series names are the channel's own (see `series.json`). The 60SecStack watermark (stack logo + @60secstack pill) sits top-right in the header on every frame, exactly as in the other reels: render `<Watermark/>` from `src/kit/Watermark.tsx` inside `CineHeader`, and never redraw or restyle it; no separate outro/end card; no subtitles at all in this format; hashtags max 5, real audiences only.

## Workflow

Stop and wait for the user at every **⏸**.

### 1. Topic → concept sheet

1. Get the topic. Choose one of the channel's own series from `series.json` (`HOW IT WORKS`, `AI ARCHITECTURE`, `CRICKET TECH`; never invent new ones, ask if none fits) and take its next episode number (tracked in `series.json` only). The header shows the series name only, no EP number (user, 2026-11-28).
2. **Research** with web search: the real mechanism, 5–10 specific numbers, history (for the re-hook), and the CS concept underneath. Keep source URLs. Never invent a number or an interview.
3. Fill the concept sheet from `script-formula.md` §0. **Length rule (user, 2026-11-28): the final reel must be ≤ 90 s; the channel is 60SecStack, so aim for 60–75 s.** Pick Tight or Standard from `script-formula.md` §2 and pick only the ideas that fit; the rest goes in the caption's arrow list.

### 2. Two scripts ⏸

Write **Version A (calm investigator)** and **Version B (promise + keyword DM)** per `script-formula.md`. For each, give:

- the beat table (`# | t | register W/S/D | VO (Roman) | on-screen text | visual`)
- word count and estimated duration at 3.1 words/s

Show the concept sheet + both versions, recommend one, and ask the user to pick or edit. For B, remind them a real one-page PDF/image must exist for the DM.

### 3. ElevenLabs package ⏸

1. Write `public/<slug>/vo.marked.txt` (Devanagari Hindi + Latin English terms, `{b:…}` beat markers, `{c:…}` cue markers on every on-screen-text word).
2. Run prep:
   `tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/cinematic-explainer-reel/scripts/cue_align.py prep public/<slug>/vo.marked.txt`
3. Give the user `vo.elevenlabs.txt` plus the voice settings from `voice-and-audio.md` (first reel: help them pick and record the voice in `series.json`).
4. Wait for `public/<slug>/voiceover.mp3`.

### 4. Align + pace ⏸

1. Run align:
   `tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/cinematic-explainer-reel/scripts/cue_align.py align public/<slug>/vo.marked.txt public/<slug>/voiceover.mp3`
   This writes `cues.json` (beats + cues in seconds and frames) and `words.json`. Check the match rate (it should be ≥ 80% on a clean VO). Spot-check interpolated cues against `words.json`.
2. Pace check (standing preference): show normal vs ×1.1 vs ×1.2 duration and words/s, recommend one (see `voice-and-audio.md`), and ask. Any option over 90 s is not allowed: if even ×1.2 exceeds 90 s, cut the script and re-record instead. Re-run align on the chosen file.

### 5. Visual plan + style frames ⏸

1. **Shot list** from the beat table + `cues.json`: for each shot, register, look (for W), camera move, chips/cards with cue IDs, transition in/out. Check the pacing rules (`visual-system.md` §7): a change every ≤ 2.5 s, a new shot every 6–8 s, 3–6 register switches, the last shot = the first shot.
2. **Asset plan:**
   - W: which props are coded low-poly vs GLB (check `public/models/index.json`, then CC0 sources; record credits).
   - S: the character sheet, then the pose list per story scene. Generate with the `higgsfield-generate` skill using the style lock and the reference image (`visual-system.md` §4). Show the character sheet ⏸ before generating the poses.
   - D: the diagrams/panels needed.
3. Build the kit if missing (`src/kit/cine/`: tokens, fonts, CineHeader, Chip, TermCard, Kicker, TimeTag, ContextTag, HudPanel, Bubble, InterviewCard, StateFlow, StoryPanel, RegisterTransition, SignOff). Build it once and reuse it afterwards.
4. Render **4–6 style frames** (`npx remotion still`): the hook frame, one W shot with a chip, one S shot with an overlay, one D panel, one term card, the dilemma/CTA. Show them and ask for a go-ahead.

### 6. Build + render ⏸

1. `src/reels/<Slug>Reel.tsx` + `src/reels/<slug>/` scenes. Import `public/<slug>/cues.json` and derive every timing from it (no hand-typed frame numbers). Register the composition in `src/Root.tsx` with the duration from `cues.json` (+ 0.5 s tail).
2. Audio: VO + music bed (ducked) + SFX per `voice-and-audio.md`. Music volume in Remotion: 0.065 under speech, 0.11 in gaps (the user found 0.10/0.17 slightly loud).
3. Run `npx tsc --noEmit` and fix errors. Render stills at each beat start for a last check, then render:
   `npx remotion render <Slug>Reel renders/<slug>.mp4`
4. Loudness: Remotion's mix lands around −21 LUFS, so always run a two-pass ffmpeg `loudnorm` (I=−14, TP=−1.5, video stream copied) on the raw render, then confirm −14 LUFS ±1. Spot-check 10+ frames across the render (include transitions) and fix everything in one re-render. Show the user.

### Ending rule (user, 2026-11-29)
- No spoken sign-off, no spoken CTA, no recap. End on the payoff/dilemma, put any CTA as on-screen text + caption + pinned comment, and cut back to frame 0 so the reel loops. Don't add explanation to fight end drop-off: longer reels lower the completion share; make beats denser instead.

### Lesson from EP 5 analytics (fog reel), the most important rule
- The reel lost ~55% in the first 3–5 s while engagement was above average. Every reel must pass the hook rules in `script-formula.md` §1a: moving frame 0, big hook text, first sentence = the claim, question by 3 s, universal first line. Check the first-3-s storyboard with the user in step 2.

### Lessons from EP 4 (lift-call-drop), build on these
- The kit lives in `src/kit/cine/` (tokens, fonts, timing, ui, StoryPanel, three). Reuse it; reel-specific scenes go in `src/reels/<slug>/`.
- Bundle once (`npx remotion bundle --out-dir=out/bundle-<slug>`) and render stills from the bundle; per-still bundling is very slow.
- 3D without an environment map: keep `metalness` ≤ 0.2 or metal renders black. The night-blueprint look (navy surfaces + drei `<Edges>` in cyan) reads far better than shaded dark geometry.
- Effects that must read through walls (signal waves) go in front of the set (higher z), not inside it. Straight wavefronts read better than arcs at close range.
- Gemini scenes made as *edits* carry a double watermark; see `scripts/gemini_mark/`.
- Story stills come out with odd UI details (floor display "0"): cover them with code overlays in image-pixel space (`StoryPanel imageLayer`).

### 7. Publish kit

Per `caption-formula.md`: `caption.txt`, `cover.png`, `grid.png` (1080×1440 crop of the cover) and `youtube.txt` in `renders/<slug>/`, next to `renders/<slug>.mp4`, like every other video in this repo. Then bump the episode counter in `series.json` and append `{slug, series, number, date}` to `episodes`.

## Environment notes

- `tools/whisper/.venv` holds faster-whisper (CUDA, large-v3). It is gitignored. To recreate it:
  `python -m venv tools/whisper/.venv && tools/whisper/.venv/Scripts/python -m pip install faster-whisper nvidia-cublas-cu12 "nvidia-cudnn-cu12==9.*"`
  The model downloads on first use (~3 GB, cached in the HuggingFace cache).
- The cue aligner turns off whisper's skip heuristics and transcribes the clean VO in one pass (exact times). For audio with music under the voice, set `CUE_CHUNKED=1` (10 s chunks); chunk mode snaps words near chunk edges to the edge, so never use it for our own VO.
- 3D renders need the GPU GL path that `remotion.config.ts` already sets (`angle`).
