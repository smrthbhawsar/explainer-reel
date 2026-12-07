---
name: reel-hook-check
description: Pre-publish review of a RENDERED reel (any format in this repo). It measures the actual mp4 (frame-0 motion and contrast, speech start, words and question in the first 3 s, dead-screen stretches, visual-event cadence, dead air, length, loudness, loop, mid-video CTAs), then reviews the opening frames, timeline sheets and transcript against a retention rubric, and returns READY or FIX FIRST with timestamped fixes. The goal is lower skip rate and longer watch time. Use before posting any reel, when the user asks "is this reel good / will it work / check the hook", after a render in any reel skill, or when comparing two cuts of the same reel.
---

# Reel hook check

The opening decides reach. On this channel the fog reel lost ~55% of viewers in 3–5 s while its likes, saves and comments were above average. This skill catches that kind of failure **before** posting, from the rendered file itself.

It cannot guarantee virality. It removes known causes of skips and drop-off and says where the reel is still likely to lose people.

- `scripts/analyze_reel.py` measures the mp4 and writes the frame sheets + transcript.
- `references/rubric.md` holds the blocking/important/signal checks and the verdict format. **Read it every time.**
- `references/calibration.md` logs real Instagram results against verdicts, so the thresholds improve.

## Workflow

1. **Measure:**
   `tools/whisper/.venv/Scripts/python -I -X utf8 .claude/skills/reel-hook-check/scripts/analyze_reel.py renders/<slug>.mp4 [--lang hi|en|auto]`
   This writes `out/reel-check/<slug>/` with `report.json`, `hook.png` (0–3 s), `timeline_*.png` (every 2 s), `ends.png` and `transcript.txt` (first 5 s marked `>>`). Use `--lang en` for English (clinical) reels.
2. **Look:** Read `hook.png` first, then the `>>` lines of `transcript.txt`, then every timeline sheet, then `ends.png`. Jump to the timestamps of any B7 static stretch.
3. **Judge:** fill the M-checks in `rubric.md` §Blocking and §Important. Treat the A1/A5/B8 numbers as signals only.
4. **Report** in the rubric's verdict format. Every fix gets a timestamp and a concrete edit: what to show, say or move, and in which file or component when it's one of our Remotion reels.
5. **If FIX FIRST and the user agrees:** apply the fixes in the reel's code or script, re-render, and re-run this check. Compare the before/after numbers.
6. **After posting:** when the user shares Instagram insights, add a row to `references/calibration.md` and adjust any threshold that predicted wrong (say which and why).

## Notes

- Needs the faster-whisper venv at `tools/whisper/.venv` (see the cinematic-explainer-reel skill's environment notes) plus ffmpeg on PATH.
- A full check of a 90 s reel takes about a minute on the GPU.
- For two cuts of one reel, run both and put their reports side by side; the 0–3 s section matters most.
