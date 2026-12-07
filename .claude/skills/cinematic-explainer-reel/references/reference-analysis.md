# Reference analysis: what makes these reels work

Source: 7 reels downloaded and studied on 2026-11-27. Six are by **Few Shot Studio** (@fewshot.studio) and one is by **DevMonk** (@devmonk.preetam). The DevMonk reel is a close imitation of the Few Shot format. Full transcripts are in `reference-transcripts.md`.

## 1. Hard numbers

| Metric | Value across the 7 | What it means for us |
|---|---|---|
| Length | 92–161 s (median 138 s) | These are not 60 s reels. Length works because a new visual beat lands every 6–8 s. |
| Speech rate | 175–200 Hindi words/min, about 3.0–3.3 words/s | Dense but calm. The calm comes from voice timbre and even rhythm, not from going slowly. |
| Narrator pitch | Few Shot: median about 117 Hz (low male, the same voice in all 6). DevMonk: about 154 Hz | The "calming" quality is a low, warm, unhurried male narrator. |
| Hard cuts (scene-change detector) | r1: 0 · r5: 4 · r7: 4 · r4: 12 · r3: 13 · r6: 37 · r2: 44 | Mostly continuous camera moves, push-ins and soft dissolves. Hard cuts only within all-3D action sequences. |
| Loudness | −14.1 LUFS integrated, all 7 | Mastered to the Instagram target. |
| Format | 1080×1920, 30 fps | Same as ours. |
| Named technical terms per reel | 2 (r4) up to 10 (r7) | One "Ise kehte hain X" every 10–14 s in the dense ones. |

**Engagement:**

- r1 (DevMonk) and r4 (Few Shot) cover the same RAC topic. DevMonk got 197.6k likes and **16,249 comments**. Few Shot got 152.6k likes and **733 comments**.
- The difference is the CTA. DevMonk says "comment RAC, DM mein bhejta hoon" (a keyword lead magnet) and adds "dost ko bhejo" (a share prompt).
- Few Shot's dilemma question ("Pehle kise loge?") gets thoughtful but far fewer comments.

## 2. The three visual registers (the 3D / 2D mix)

Every reel switches between three registers. The switch itself carries meaning:

| Register | Look | Used for | Examples |
|---|---|---|---|
| **W · 3D world** | Stylised low-poly 3D with soft global light and toy-like proportions. Either a daylight sim look (r2 trains, r6 warehouse) or a night/navy blueprint look (r4 wireframe train, r5 glowing PCB city, r3 dark elevator tower). | Physical reality, scale, *where* things happen. Establishing shots, the journey of an object, cause and effect in space. | Train at outer signal from a POV on the door; overhead fields with blocks tinted along the track; warehouse aisles; RAM chip as a city on a circuit board |
| **S · 2D story** | Flat cartoon illustration with bold black outlines and flat fills, Indian everyday characters, muted navy/blue palette with one warm accent. Shown as stills with pose variants, a slow push, crossfades between poses, and code-drawn chips and arrows on top. | Human emotion and the "you" moment: the frustration hook, the reaction, the payoff ("tum apni berth pe"). | RAC: you hugging your knees next to the uncle; TTE pointing; you sleeping on the berth at the end. BGMI: sniper over the cartoon map, scope view. |
| **D · 2D diagram / HUD** | Dark navy with a faint grid, cyan line-art figures, rounded pill chips, glass panels, monospace labels, simple timelines and state boxes. | Abstract logic: queues, state machines, timelines, scores, request paths, "how the computer thinks". | RAC queue of line-art people with WL/RAC/CNF chips; WL → RAC → CNF state machine; chart timeline "10 ghante pehle"; PRS server panel with a list. |

**Rhythm of switching (the pattern you spotted):** the reel opens in **S** or **W** (human/physical), dips into **D** to explain the mechanism, and comes back to **W/S** to show the consequence in the real world. Usually 3–6 register switches per reel.

- r4: S hook → W (wireframe train, "the hard question") → D (berth-sold/empty chips) → S (standing crowd: the airline option) → W → S (RAC seat) → D (queue, state machine, chart timeline) → W (final chart on train) → S (TTE gives berth) → S end.
- r1: S hook → W (night train, 2:00 AM) → D (seat map, PRS list, state machine, chart) → W (chart goes with the train) → D (TTE handheld UI) → S payoff → S CTA.
- r7: S (cartoon sniper) → W (3D phone in hand) → W (globe: India → server arc) → S scope view in slow-mo with an ms counter (D overlay) → W (server rack with phones around it).
- r2, r3, r6 stay almost entirely in **W**, with **D** elements as overlays only (lift controller glass panel, weight-check board). Even all-3D reels keep the D language for panels.

**How the switches are done (transitions):**

1. **Shape match-cut:** a window in the 2D story blurs into a rounded glass panel that becomes the D card ("THE MIDDLE WAY", r4).
2. **Push-in through an object:** the camera flies into a phone screen, a server or a window, and the next register is "inside" it (r5: phone → PCB city).
3. **Soft blur dissolve (~10–14 frames)** with the background staying navy, so the colour field never jumps. This is why the cut detector barely fires.
4. **Overlay escalation:** D chips and panels appear *on top of* W/S first, then the background dims to navy and D takes over.

Constant across all registers: the same header bar, chip style, colour semantics and navy base. That consistency is what makes the mixing feel premium instead of chaotic.

## 3. On-screen text: keywords only, never subtitles

There are no running captions at all. Text appears in these forms only:

| Element | Look | Rule |
|---|---|---|
| **Header bar** (persistent) | Top: `SERIES NAME · 026` in a small wide-tracked monospace (series number in yellow) left, `@handle` right. Faint navy gradient behind. | Always on. The series number builds a binge habit. |
| **Keyword chip** | Uppercase, bold condensed sans, on a dark navy pill (or a coloured pill for semantic items), 1–3 words. Pops in exactly on the spoken word and is pinned to the object it names (3D-anchored). | Max 2 chips on screen. A chip names a thing or a number: `OUTER SIGNAL`, `40 MIN`, `TUMHARI TRAIN`, `PIN CODE 110085`. |
| **Term card** ("this is called") | A small `THIS IS CALLED` kicker over the term in big bold type, in a yellow-outlined dark box. Optional subtitle (`Reservation Against Cancellation`). | Appears on every "Ise kehte hain X". It is the *save-worthy* moment. |
| **Section kicker** | `—— THE HARD QUESTION` in small yellow monospace, upper-left. English. | Marks chapters: THE HARD QUESTION, LET'S DESIGN, THE MIDDLE WAY, ONE STEP FORWARD, EVERY TICKET'S PATH, WHEN THE CHART IS MADE. |
| **Context tag** | Time chip `RAAT · 11:48 PM`, `SUBAH · 8:10 AM`; a persistent `PEHLE` tag bottom-left during a flashback. | Sets time/place without narration. |
| **HUD / glass panel** | Rounded translucent navy card with monospace headings: `LIFT KA CONTROLLER UP ▲ / DOWN ▼`, `SHOULD BE 412 g · IS 980 g · WRONG WEIGHT`, a TTE handheld list, `0057.3 ms ◀◀ REWIND`. | Shows the system's internal state live. Numbers tick. |
| **Speech/thought bubble** | White rounded bubble, dark text: `Pehle aao, pehle pao`, `COMMENT PE BATAO`. | Inner voice and the CTA. |
| **Interview card** | `Amazon · SDE 2 · Interview` window, the question typing in. | Career stakes, once per reel. |
| **Sign-off** | Brand line in clean sans over the final (looping) shot. | Never a separate end card. |

**Colour semantics (strict):** green = success/confirmed/free; red = problem, failure, painful number (`40 MIN`, `WRONG WEIGHT`, `CANCELLED`); yellow/amber = the concept being taught, term cards, kickers, "TUM/YOU"; navy pill with white text = neutral object label; cyan = system/data lines.

## 4. Script anatomy (Few Shot formula)

Every Few Shot script follows the same 9-beat spine. Timings are from r4/r2/r3/r6/r7:

| # | Beat | Time | Signature line | What it does |
|---|---|---|---|---|
| 1 | **Cold-open micro-story** | 0–6 s | "Tumne X kiya. Y hua. Phir bhi Z. **Kyun?**" | Second person, present tense, 3–4 short clauses, an everyday frustration everyone has had. Ends on a one-word "Kyun?". |
| 2 | **Wrong belief / hard question** | 6–15 s | "Sabko lagta hai…, par…" or "Kyunki X ke saamne ek **mushkil sawaal** hai." | Names the real design problem as a question the viewer can't answer. |
| 3 | **Interview anchor** | 10–30 s (sometimes late, as the CS bridge) | "Amazon ke ek SDE 2 interview mein yahi pucha gaya tha: … design karo." | Turns trivia into career value. One line. |
| 4 | **Naive solutions fail** | 15–35 s | "Agar X aisa karta, to… Aur agar …, to…" | 1–2 obvious designs and exactly why each breaks. |
| 5 | **The real design + name** | ~30–40 s | "Isliye beech ka raasta nikaala gaya… **Ise kehte hain** RAC." | First term card. |
| 6 | **Mechanism chain** | middle | "Ab system ke andar chalte hain." → step, step, "Ise X kehte hain" ×3–9 | Each step is one physical image followed by one named term. Concrete numbers everywhere (900 score, 412 g, 87 billion, 10 ghante). |
| 7 | **Mid-reel re-hook** | ~60–70% mark | "**Ab aata hai sabse mazedaar hissa.**" / "Ab ek twist." / "Aur ek mazedaar baat pata hai?" | Resets attention before the drop-off zone. |
| 8 | **CS bridge + callback** | last 20 s | "Computer mein bhi yahi taala lagta hai… Ise kehte hain mutex." then "**Agli baar** X ho, to yaad rakhna…" | Generalises to a CS concept, then reframes the opening frustration with empathy ("wo tumhe bhooli nahi hai"). |
| 9 | **Role-reversal dilemma + sign-off** | last 10 s | "**Ab X tumhara hai.** Option A, to … Option B, to … Pehle kise loge? Comment mein batao." + "This is Few Shot Studio. Big ideas, one example at a time." | Hands the viewer the designer's chair. Two options, each with a cost. The sign-off plays over the opening shot, so the reel loops. |

**Line-level rules visible in all six:**

- Sentences are 6–14 words. One idea per sentence. Conditionals in the form "X hua, to Y."
- Always "tum/tumhara", never "aap". The viewer is the protagonist ("tumhari train", "tumhara phone", "TUM" chip).
- English for technical nouns (state machine, batch job, UDP), Hindi for everything else.
- Every abstract claim gets a physical image from the same story world ("storage ek bada cupboard hai, RAM ek table hai").
- One story world per reel. The same object travels the whole reel (your phone, your train, your goli).
- No filler ("dosto", "toh basically"), no "aaj hum seekhenge".
- Facts are oddly specific and checkable (pichhli raat aath baje, 55 crore+, 7 jodi joote per second).

**DevMonk's variations (r1):**

- **"Par ruko"** pattern interrupt plus an *outcome promise* in the hook: "Raat 2 baje yahi ticket tumhe poori berth dila sakta hai. Bas pata hona chahiye ki andar kya chal raha hai." The viewer stays to collect the payoff.
- **Personal progress meter:** "Tum RAC 7 → RAC 6 → seedha RAC 2 → RAC 1 → berth." The viewer's own number counts down through the explanation.
- **Lead-magnet CTA:** "Poora flow ek page mein chahiye? Follow karo aur comment karo 'RAC'. DM mein bhejta hoon." plus "us dost ko bhejo jo regularly train mein jaata hai". This drove 22× the comments.
- A persistent "Follow" button bottom-left for the whole reel.

## 5. Post caption pattern

**Few Shot (r2–r7):**

1. Line 1 repeats the hook, then ` · <Series> <NNN>`. Example: "Button pehle tumne dabaya. Lift ruki hi nahi… Kyun? · Isse Kehte Hain 008"
2. A searchable Hinglish line with an English gloss in brackets, then "Asli raaz: …" in one sentence. Example: "Lift kaise decide karti hai ki pehle kise le (how a lift decides whom to pick up first)."
3. An arrow glossary of every beat: `→ term: one or two sentence explanation`. This is the whole reel as notes, which is what earns saves.
4. The interview line.
5. The callback line.
6. "System design revise karne ke liye save kar lo."
7. The dilemma question + "Comment mein batao."
8. Only 2–3 hashtags: `#systemdesign #<topic>`.

**DevMonk (r1):** hook + 🚆, one dense "how it flows" paragraph with ` - ` separators, the keyword-DM CTA + share ask, 3 hashtags, then a plain **search-keyword line** ("rac ticket, rac kya hai, reservation against cancellation, waiting list, chart preparation…") for Instagram search.

## 6. Production reading (how they likely make it)

- **3D:** a real 3D package with low-poly kit-bashed assets, simple characters, baked soft light and a stylised sky. Camera work is smooth spline flights with ease-in/out. All of this is achievable in `@remotion/three` with code-built low-poly sets and GLB props.
- **2D story:** AI-generated cartoon stills with a locked style and consistent characters (the same faces across 4–6 poses), animated with slow push-ins, crossfades between poses, and code-drawn overlays. There is no frame-by-frame animation.
- **2D diagram:** a motion-graphics layer (cards, chips, line-art figures, timelines) that is easy to build in React/SVG.
- **Audio:** one narrator, a soft ambient music bed under the voice (it is loud enough to confuse speech recognition, so it sits close under the VO, not far below), and small UI SFX on chip pops and whooshes. Mastered to −14 LUFS.
