# Voice and audio

## Narrator target

The reference narrator (Few Shot Studio, the same voice in all 6 reels) is a **low, warm, unhurried male voice**: median pitch about 117 Hz, even rhythm, no hype, slight smile on the payoff lines. He still delivers **3.0–3.3 words/s**. The calm comes from timbre and evenness, not from slowness.

## ElevenLabs setup

- **Model:** **Eleven v4**, the user's choice (2026-11-28, "giving best result"). Use it by default. If v4 shows different setting controls than the table below, keep their intent: calm and consistent, a little warmth, no theatrics.
- **Voice:** from the Voice Library, filter Language = Hindi and search "narrator", "documentary", "calm", "storyteller", "deep". Shortlist 3 and generate the **same hook paragraph** with each. Pick the one that sounds like someone explaining to a friend at night. Avoid "news anchor" and "motivational" voices. Once chosen, record its name/ID in `series.json` (`voice`) and reuse it on every reel. One consistent voice = channel identity.
- **Settings (starting point):**

| Setting | Value | Why |
|---|---|---|
| Stability | 0.55–0.65 | Calm and consistent across 2 min, but not robotic |
| Similarity | 0.75 | |
| Style exaggeration | 0.10–0.20 | A hint of warmth; higher gets theatrical |
| Speaker boost | On | |
| Speed | 1.0 | Pace is handled in the script, and optionally ×1.2 in post (see below) |

- **Input:** paste `vo.elevenlabs.txt` (Devanagari + English terms, one paragraph per beat). Generate in one go when possible. If you split it, split at beat paragraphs and stitch with 250 ms gaps.
- **Check before accepting:** the term names are said as English, numbers are said the intended way, and no paragraph rushes. Regenerate single paragraphs that misread.
- Ask the user to export **MP3 44.1 kHz 192 kbps** and save it as `public/<slug>/voiceover.mp3`.

## Pace check (standing user preference)

After the audio arrives, run the align step, then show both options:

- normal: duration, words/s
- ×1.2 (`ffmpeg -i voiceover.mp3 -filter:a atempo=1.2 voiceover.fast.mp3`, pitch kept): duration, words/s

Ask which to use, unless the user already said. **Recommendation for this format:** if normal pace is already ≥ 3.0 words/s, keep it. The calm narrator is the point, and ×1.2 makes a deep voice sound rushed. Re-run alignment on whichever file is chosen.

## Music bed

- Soft ambient/lo-fi pad: slow (70–90 BPM), no vocals, no busy drums. A warm, curious, late-night mood.
- Sources: a royalty-free library the user has rights to (YouTube Audio Library, Pixabay Music, or Instagram's in-app audio added at upload). Save it as `public/<slug>/music.mp3` and note the source in `public/<slug>/CREDITS.md`.
- Level: about **−24 dB under the VO** while speaking (Remotion volume 0.065, 0.11 in gaps; the user asked for it slightly lower than the first mix), rising +6 dB in the 1–2 s gaps between beats (sidechain-style ducking via `volume` callbacks keyed to beat times). The references sit close under the voice, so it should be noticeable but never fighting the words.
- One small swell at the re-hook beat ("sabse mazedaar hissa") and at the dilemma.

## SFX (subtle, UI-like)

| Event | Sound | Level |
|---|---|---|
| Chip pop | soft tick/pop (20–40 ms) | −24 dB |
| Term card | soft low "thock" + airy shimmer | −20 dB |
| Register transition | short whoosh (200–350 ms) | −22 dB |
| Number tick | quiet digital ticks during the count | −28 dB |
| Failure (red) | muted two-note "denied" blip | −22 dB |
| Diegetic | train horn, lift ding, scope zoom, warehouse beep, small and occasional | −18 dB |

Put the SFX files in `public/sfx/` (reuse existing ones if they fit, and note their sources).

## Master

- Mix in Remotion with `<Audio>` volume callbacks, then render.
- Target **−14 LUFS integrated, −1 dBTP**. Check after rendering:
  `ffmpeg -i renders/<slug>.mp4 -af ebur128=peak=true -f null -` (read the `I:` and `Peak:` lines in the summary).
  If it is off by more than 1 LU, adjust the master gain in the composition and re-render the audio.
