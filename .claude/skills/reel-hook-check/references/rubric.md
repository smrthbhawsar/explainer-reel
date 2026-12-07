# Reel review rubric

Two layers:
- **Automatic checks (A/B/C/D)** come from `analyze_reel.py`. They are measurements and signals.
- **Manual checks (M)** are your judgement from `hook.png`, the timeline sheets, `ends.png` and `transcript.txt`.

The manual layer decides the things that need meaning (claim vs scene-setting, story).

Why these rules: Instagram's reach depends first on **skip rate** (people swiping away in the first ~3 s) and then on watch time. On the fog reel, ~55% left in the first 3–5 s while likes, saves and comments were *above* the channel average. The opening decides reach; the rest decides likes and saves.

## Blocking (any one = FIX FIRST)

| ID | Check | Pass when | How to verify |
|---|---|---|---|
| **M1** | Frame 0 stops the scroll | A clear subject doing something (not a still with a slow zoom), good contrast (A2 ≥ 40 is a hint), and a **big hook headline**: 2–6 words, ≥ 70 px, top third, readable with sound off, visible on the very first frame | `hook.png` first tile |
| **M2** | First sentence is the claim | The first spoken sentence (≤ 2.5 s) is the surprising claim or question tied to what's on screen. **Fail** if it opens with time/place/greeting/setup ("December ki subah, Delhi…", "Aaj hum baat karenge…", "Dosto…") | `transcript.txt` lines marked `>>` |
| **M3** | Curiosity gap open by 3 s | By 3 s the viewer knows there's a puzzle they can't answer yet (spoken question, or claim + headline); the answer is held back | `hook.png` + transcript |
| **B7** | No dead screen | No stretch > 2.5 s where the screen barely changes while the voice talks (an intentional sign-off hold is excluded automatically) | report + timeline sheets at those timestamps |
| **C12** | Length | ≤ 90 s (channel rule); 60–75 s ideal | report |
| **D16** | Loudness | −14 ±1 LUFS, peak ≤ −1 dBFS | report |
| **C14** | No spoken CTA / sign-off | No spoken follow/like/comment/save/DM ask **anywhere**, and no spoken brand sign-off at the end (they signal "it's over"; a mid-video ask dropped views on this channel). CTAs are on-screen text + caption + pinned comment | report (C14, C15) |

## Important (each one = a WARN with a concrete fix)

| ID | Check | Pass when |
|---|---|---|
| **M4** | Universal first line | Someone outside the region/niche still finds the first line surprising (regional details come later) |
| **M5** | Open loops | Each beat answers the previous question and opens a new one; no stretch of > 10 s that only explains without a new question, number or turn |
| **M6** | Re-hook | A turn ("Ab asli twist", "Par ruko", a surprising number) between 40–70% of the runtime |
| **M7** | Visual pacing | On the timeline sheets something changes every ≤ 2.5 s: camera move, chip, pose, number. Diagrams build up and are never shown complete and static |
| **B8** | Event cadence | The longest gap between visual events is ≤ 5 s (signal; confirm on the sheets) |
| **M8** | Safe zones and readability | No text in the bottom 420 px or the right 120 px (Instagram UI); chips ≥ 38 px; at most 2 chips + 1 card at once |
| **M9** | Ending | The biggest reveal or the dilemma is the last line (an open question stays alive until the last 5–8 s); no recap; the last frame ≈ the first frame (C13 ≥ 0.92) with a quick cut so the reel loops; no end card |
| **M10** | Sound | Speech starts at ≤ 0.5 s (A3); no dead air > 1 s (B10); music sits under the voice; sound effects are sparse (whooshes on big moves, 2–4 pops, one riser + impact) |
| **M11** | Brand | Header + 60SecStack watermark visible; cover/first frame consistent with the caption's first line |

## Signals only (never block on their own)

- **A1** (frame-0 pixel motion): slow zooms and chip pops inflate it; faint subjects (e.g. a plane in fog) deflate it. Use `hook.png` to judge real motion.
- **A5** (spoken question word by 3 s): a claim + headline also counts; M2/M3 decide.
- **A6** (words in the first 3 s ≥ 7): fewer words means a slow start; more than ~12 in 3 s can feel rushed.

## Verdict format

```
VERDICT: READY | FIX FIRST
Blocking: <ids + one line each, with timestamps>
Fixes (in priority order):
1. <timestamp> <what to change> <why it costs viewers>
...
Strengths: <2–3 things to keep>
Predicted risk: <where the retention curve will most likely drop, with timestamps>
```

Never promise virality. Say which rules the reel passes and where it is still likely to lose people.
