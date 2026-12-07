# Shot list · lift-call-drop · HOW IT WORKS · EP 4

VO: `voiceover.mp3` (1.1×), 113.5 s → composition 3420 frames @30fps (+0.5 s tail). All times come from `cues.json`; frames shown are approximate.
Persistent: `CineHeader` (HOW IT WORKS · EP 4 + 60SecStack watermark), and a **signal meter** HUD (Version B progress meter, bottom-left above the IG UI). It reads −85 dBm at the start, falls through the reel, and recovers in shot 7.

Registers: **S** = 2D story still · **W** = 3D world · **D** = 2D diagram/HUD. Register switches: S→W (12.8 s), W→D (34.3 s), D→W (72.6 s), W→D (79.4 s), D→S (90.3 s), and the loop back to the opening S frame.

| # | Time | Reg | Picture | On-screen (cue → text) | Transition out |
|---|---|---|---|---|---|
| 1 | 0–12.8 | S | Office lift at dusk. You, phone at ear, as the doors close (pose L1) → phone pulled away, frowning (L2) → staring at the phone (L3). Slow push-in; floor display ticks 1→2→3. | `TimeTag SHAAM · 6:40 PM` · hello → bubble "Hello? Hello?" · floor3 → display **3** · cut → `CALL ENDED` (red) · twosec → `2.00 s` slow-mo counter appears. Meter −85 → −112 | pushThrough into the phone |
| 2 | 12.8–25.3 | W (interior-warm, dusk) | Camera pulls out through the lift's glass cutaway to the whole building, then to the cell tower 300 m away. Signal rings expand from the tower and break on the facade. | Kicker `—— THE HARD QUESTION` · tower → `TOWER` pinned · whatsapp → green chat bubble + `WHATSAPP` · question → bubble "Tum chup ho, ya gaayab?" | camera dives back into the shaft |
| 3 | 25.3–34.3 | W | Lift-shaft cutaway: a steel car between floors. Rings hit the car walls and deflect off it (cue bounce). | steel → `STEEL KA DABBA` · bounce → ring flash · faraday → **TermCard "Faraday cage"** (held 3.2 s) | overlayTakeover → D |
| 4 | 34.3–45.6 | D | Line-art: a big tower (amber megaphone waves) on the left, a small phone on the right. | towerloud → tower waves pulse · watt → `0.2 WATT` · down → green arrow tower→phone ("mummy ki awaaz") · uplink → red arrow phone→tower fading out + label `UPLINK` | blurDissolve |
| 5 | 45.6–55.3 | D | The design question as two cards. | Kicker `—— LET'S DESIGN` · design → "CALL KAB KAATEIN?" · opt1 → card `TURANT KAATO → har pillar pe drop` (red) · opt2 → card `KABHI MAT KAATO → khaali line` (red) | shapeMatch (card → panel) |
| 6 | 55.3–72.6 | D HUD | `PHONE ↔ TOWER` glass panel: rows of sync ticks, a counter and a timer ring. | hello2 → 3 tiny "hello?" bubbles · count → red OUT-OF-SYNC ticks 1…N · timer → timer ring starts · recover → ticks turn green, ring pauses, then drops again and the ring resumes · fail → `LINK FAILED` · rlf → **TermCard "Radio link failure"** (held 3.6 s). Meter −120 | pushThrough → W |
| 7 | 72.6–79.4 | W | Back in the shaft: the phone sends small "reconnect" pulses; the doors open and the rings flood in. | reconnect → label `RE-ESTABLISHMENT` · doorsopen → the doors slide · saved → `CALL CONNECTED` (green). Meter jumps to −95 | overlayTakeover → D |
| 8 | 79.4–90.3 | D | A server rack in the centre with ~6 phones around it, each sending heartbeat pulses (ECG-style blips along the lines). | apps → `WHATSAPP JAISE APPS` · ping → one blip highlighted + label "chhota message" · timeout → one phone's blips stop; a timeout ring counts · offline → `OFFLINE` (red) · heartbeat → **TermCard "Heartbeat"** | blurDissolve → S |
| 9 | 90.3–96.9 | S | You step out of the lift and the phone rings again, with a slight smile (pose L4). | lastsec → signal bars refill (small amber) | crossfade |
| 10 | 96.9–109.1 | S | Basement parking, you on a call looking frustrated (pose P1). Dimmed, with CTA cards on top. | tips → bubble "5 PRACTICAL TIPS?" · keyword → card `FOLLOW + COMMENT · "SIGNAL"` · share → chip `PARKING WALA DOST` | crossfade to the opening frame |
| 11 | 109.1–114 | S | Same frame as shot 1 (L1, doors closing), so the reel loops. | brand → SignOff "This is 60SecStack. The tech behind everyday things." | — (loop) |

## Assets

**S: story stills** (Higgsfield, style lock from `visual-system.md` §4, 1080×1920)
- `character_sheet.png`: "you", Indian man in his mid-20s, light-blue office shirt, ID lanyard, short black hair, front / 3⁄4 / side views
- `L1.png` lift interior at dusk, steel walls, floor display; you with the phone at your ear as the doors start closing
- `L2.png` same lift; phone held slightly away, frowning, mouth open saying "hello?"
- `L3.png` same lift; staring at the phone screen, annoyed
- `L4.png` the lift doors open onto an office corridor; you step out smiling, phone ringing
- `P1.png` dim basement parking with concrete pillars; you on a call, frustrated

**W: 3D, all coded low-poly** (nothing suitable in `public/models`)
- An office building with glass-cutaway lift shaft, floors and windows; a steel lift car with sliding doors
- A lattice cell tower with 3 panel antennas; ground, street and a dusk sky gradient
- Signal rings: expanding translucent shells that fade with distance and break on contact

**D: diagrams/HUD** (React/SVG)
- Line-art tower and phone, voice arrows, two option cards
- The PHONE↔TOWER sync panel with counter + timer ring; a server rack + phones with heartbeat lines
- The signal meter HUD; the CTA card

**Audio:** a soft late-night ambient bed (needs a source), UI pops/whooshes, plus a lift ding at the start and at doors-open in shot 7.
