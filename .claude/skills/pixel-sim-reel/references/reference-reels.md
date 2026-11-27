# Reference reels: what the 8-bit sim format does

Studied 2026-11-27: 9 reels from 5 creators. Local copies (private reference only — never reuse
their footage or audio): `c:\ProgramaticReel\downloads\8bitengineering\` (V8, Subaru boxer,
rotary, radial, 2-stroke) and `c:\ProgramaticReel\downloads\references\` (@bitwonder nuclear
fission 507K likes, an 8-bit bruise-healing reel 272K, @engineeredwithin drill 169K, an F1 V8
"why it screams" 116K).

We copy the **mechanics**, never their look: our palette is 60SecStack navy/cyan/teal/emerald,
our own fonts, our watermark.

## The shared formula

1. **A time dial is the story.** Every reel turns a process that's too fast / too slow / too big
   into a watchable one and labels the speed on screen:
   - slow-mo: `REAL SPEED → 8x → 1024x SLOW → x2 FASTER! → REAL SPEED` (drill), `X1/600` (F1),
     `SLOW-MO 1/32 → 1/15 → 1/8 → 1/2` (8bitengineering)
   - fast-forward: `▶ SLOW` impact, then `⏩ DAY 1, 2, 3, 5, 7, 11, 14` (bruise)
   - exponential counter: `GENERATION 3: 4 → 16 → 128 → 32,768 → 6.0×10²³` (fission)
   Each speed jump is announced (a red `x2 FASTER!` chip, a numbered step) so it feels like
   levelling up.
2. **No voiceover.** The sound IS the simulation: a blip per fission split that accelerates,
   engine pulses that spread out in slow-mo and merge at speed, a deliberate silence before the
   finale. Creators flag it (`#satisfyingsounds`, 🎧, "get the full soundtrack").
3. **A live readout is always moving:** RPM, motor RPM with leading zeros, splits, gear/mph, day
   counter, frequency bars, FORCE meter.
4. **Frame 1 = a question + a shocking number:** "How does a drill work? 15,360 RPM: faster than
   F1", "Why does a V8 sound like this?", "At 7,000 RPM: 233 bangs a second".
5. **Numbered questions as levels:** ① WHAT SPINS IT? ② WHY GEARS? ③ WHY THE NUMBERS? ④ WHAT
   HOLDS THE BIT? ⑤ WHAT POWERS IT?
6. **One hero object**, outside → cutaway/exploded → outside again. The ending matches the start
   so the reel loops.
7. **A sensory climax:** "NOW… FLOOR IT", the explosion, "REAL SPEED", "where humans scream".
8. **Pixel look:** pixel fonts, limited palettes, dithering, dark backgrounds. 2D pixel art
   performs as well as low-poly 3D (fission, pure 2D, has the most likes in the set).
9. **Length 24–62 s**, most 26–36 s. Soft CTA at most (follow poster, link in bio).

## How they do captions (our `PixelCaptions` follows this)

- **Top band, centred, boxed** chip; the hero object owns the middle of the frame.
- **Typewriter reveal** (~0.3 s per line) — caught mid-type in the V8 reel ("EACH BANG B…"). The
  box appears at full size first, so it never grows while typing.
- **Held 3–5 s** — no voice, so the viewer needs time to read. ~6–8 captions per reel.
- **1–2 lines, ALL CAPS, ≤ ~6 words.** Two colours: one line white, the other (or just the key
  number/word) in the accent colour (cyan in the V8 reel, yellow numbers in F1/fission).
- **Disappears instantly**, with a short empty gap before the next chip so each change registers.
- **Speed label top-left** (`‖ SLOW-MO 1/15`, `▶ REAL SPEED`), separate from the caption.
- **Callout labels with leader lines** pinned to parts (SUN GEAR, PISTON, EXHAUST VALVE).
- **Numbered badge** on question captions (drill).

## Topic ideas by mode (tech, Indian audience)

| Mode | Ideas |
|---|---|
| Slow-mo | UPI payment in 1/1000 slow-mo, CPU clock tick, Tatkal 10:00:00 rush, DRS ball tracking, Wi-Fi packet |
| Fast-forward | UPI refund T+1, phone battery over 2 years, SIM porting, cheque clearing |
| Exponential | OTP brute force (done: `otp-crack`), password length vs crack time, WhatsApp forward going viral, DDoS botnet |
