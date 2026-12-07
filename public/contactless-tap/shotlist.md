# contactless-tap · shot list (Version B, ×1.2 VO, 65.0 s + 0.5 s tail)

Registers: W = 3D (night-blueprint look: navy props, cyan edges, the card's copper coil is the warm accent), S = 2D story still, D = diagram/HUD.
Times are cue times from `cues.json` (seconds). Persistent: CineHeader (HOW IT WORKS + watermark) and the **LockMeter** (4 lock icons top-right under the watermark; each lights amber when its lock is explained, all four pulse at the payoff).

| # | t (s) | Reg | Shot / camera | On screen (cue) | In/out |
|---|---|---|---|---|---|
| 0 | 0.0–3.3 | W | Card swoops in from top-right onto the POS reader, field rings pulse, green tick at 0.5 s. Camera low 3/4, slow push. | Hook headline "Bina PIN · ₹5,000" (frame 0) + line 2 "Chor kyun nahi?" (≈1.5 s); chip `PIN ✕` (nopin 0.72), `₹4,999 ✓ · 0.5 s` (fivek 1.18) | cut in · blur out |
| 1 | 3.3–10.3 | S | Metro still M1: crowded coach, a hand with a pocket POS creeps to a jeans back pocket; push in on the pocket. M2 at "par ruko": hand freezes, commuter glances. | chip `METRO · RUSH HOUR` (metro 3.40), red ring on pocket (pocket 4.62), Kicker `PAR RUKO` (wait 6.00), 4 lock icons fly into the LockMeter (locks 8.70) | blur → push |
| 2 | 10.3–26.2 | W | X-ray card hero. Card rotates to face camera, turns translucent (X-ray), copper coil glows along the edge; POS field rings rise from below; card drifts into the field → current pulses run round the coil → chip lights; pull back to a side view with a 4 cm ruler; card slides out → coil dies. | LockMeter #1 lights (lock1 10.30); `NO BATTERY · NO SWITCH` (11.60); `COPPER COIL` pinned (13.84); `13.56 MHz FIELD` (15.96); `CHIP ON` green (18.28); **TermCard "Inductive coupling"** (20.42); red ruler `4 CM` (22.46); `JEB SE CHIPKAO` red (24.88) | blur in · pushThrough into the chip |
| 3 | 26.2–40.3 | D | Challenge–response HUD: POS panel (left) ↔ chip panel (right) with a cyan link. Card number row crossed out; random number flies POS→chip; key glows in chip; signed code flies back; second tap shows a new code; replayed copy hits the bank → red. | LockMeter #2 (lock2 26.18); `4532 •••• 9010` struck `NUMBER ✕` (28.36); `RANDOM 8F3A·21C7` (30.06); amber key (32.20); `CODE 7D19…` (33.32); new code ticks (34.92); **TermCard "Cryptogram"** (36.24); copy → `REPLAY` (36.80); `DECLINED` red (38.94) | blur |
| 4 | 40.3–49.9 | W | Twist: wallet opens, two cards stacked; wallet drops to the reader; BOTH coils light; POS screen flips red. Faster camera orbit. | LockMeter #3 (lock3 40.28) + "sabse mazedaar" music swell; `2 CARDS` (42.36); both glow (44.36); POS screen `PRESENT ONE CARD` red (46.94); concept chip `CARD COLLISION` (48.52) | blur in · blur out |
| 5 | 49.9–57.7 | D | Money trail: POS machine → arrow → a KYC'd merchant account card (name + PAN ✓) → RBI cap stamp; ₹ counter tops out at 5,000. | LockMeter #4 (lock4 49.88); `MERCHANT KYC ✓` (51.96); account card `NAAM · PAN · BANK ✓` (54.72); `RBI` badge (56.38); big `₹5,000 MAX` (57.14) | blur |
| 6 | 57.7–65.0 | D→S | All 4 locks swing to centre and pulse; "inaam" = small ₹5,000 coin vs 4 locks; then story still O1: the scammer on a phone call, "OTP batao" bubble. | locks centre (allLocks 57.72); `INAAM: ₹5,000` (prize 60.46); still O1 (notpocket 62.42); red `OTP` chip (otp 63.70); share text "Us dost ko bhejo jo card foil mein lapet ke rakhta hai" (60.5 → end, amber, ≥ 2 s) | blur in · hard cut |
| L | last 0.5 s | W | Frame-0 shot + headline (loop) | — | cut |

Pacing check: something changes every ≤ 2.5 s (cue gaps max 2.6 s, covered by camera moves); 7 shots in 65 s (≈ 9 s avg; W shots 2/4 have 3 camera phases each); register switches W→S→W→D→W→D→S = 6; last shot = first shot.

## Assets
- **W (coded, no GLB):** POS terminal (rounded box, screen plane, contactless symbol), card (rounded box, X-ray material, copper coil as a drei `Line` of 4 nested loops, chip), wallet (two hinged boxes), field rings (torus/Line rings), ruler.
- **S (Higgsfield, style lock):** character sheet (commuter "tum" + the pickpocket), M1 metro pocket, M2 (edit of M1: freeze + glance), O1 scammer on phone.
- **D:** ChallengePanel (scene 3), MoneyTrail (scene 5), LockMeter (persistent) + LockFinale.
- **Audio:** music bed (reuse a Pixabay lo-fi), SFX sparse: tap beep at 0.5 s, whoosh into X-ray, tech-slide on the 2 term cards, denied on DECLINED and PRESENT ONE CARD, riser into the payoff, impact on OTP.
