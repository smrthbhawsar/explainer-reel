# Script formula

Read `reference-analysis.md` §4 first. This file is the *how-to*.

## 0. Before writing: the concept sheet

Fill this in and show it to the user with the scripts. Every line of the script comes from it.

```
Story world      : one everyday scene the viewer has lived (train at outer signal, lift skipped you)
Protagonist      : "tum" + one object that travels the whole reel (tumhara phone / tumhari train)
Frustration      : the 1-line pain that opens the reel
Wrong belief     : what everyone assumes ("sabko lagta hai…")
Hard question    : the design problem in one question
Naive designs    : 1–2 obvious solutions + why each breaks
Real design      : the trick, in one sentence
Term chain       : 2–4 named terms in order (only 2–3 get a spoken "Ise kehte hain" + term card in a ≤90 s reel; the rest are on-screen labels or caption notes), each = one physical image + one number if possible
CS bridge        : the general CS concept underneath (mutex, LRU, state machine…)
Interview anchor : ONLY if verifiable (source link). Otherwise use the generic form, see §4
Re-hook          : the surprising fact or history saved for the 60–70% mark
Callback         : "Agli baar …, to yaad rakhna, …" (empathy reframe of the frustration)
Dilemma          : "Ab <system> tumhara hai." Two options, each with a visible cost
Facts + sources  : every number with its source URL (research it, never invent)
```

## 1. Two versions, always

The user picks one (standing preference: offer two engagement styles for every new reel).

### Version A: "Calm investigator" (Few Shot style)

- Hook: micro-story → "Kyun?"
- Ends with the role-reversal dilemma → "Comment mein batao."
- Strength: retention, saves, loops (the last line cuts straight back to the opening shot).
- Use when the topic has a real trade-off people will argue about.

### Version B: "Promise + payoff" (DevMonk style)

- Hook: micro-story → **"Par ruko."** → outcome promise ("…yahi X tumhe Y dila sakta hai. Bas pata hona chahiye ki andar kya chal raha hai.")
- Keeps a **personal progress meter** the viewer watches move (RAC 7 → 6 → 2 → 1 → berth; 86% → 40%; 1000 ms → 57 ms).
- Ends with a **keyword-DM CTA** + share ask: "Poora flow ek page mein chahiye? Follow karo aur comment karo '<KEYWORD>'. DM mein bhejta hoon. Aur us dost ko bhejo jo <specific person>."
- Strength: comments and shares (22× the comments on the same topic).
- Needs a real one-page PDF/image to send. Tell the user it has to exist, and that ManyChat (or similar) handles the DMs.

Both versions share beats 2–8 below. Only the hook framing and the ending differ.

## 1a. Hook rules (from real analytics, EP 5 fog reel, 2026-11-29)

The fog reel lost **~55% of viewers in the first 3–5 s** (retention 100% → 45%), while like/save/comment rates were *above* the channel's average. The middle worked; the opening didn't. Causes and rules:

1. **Frame 0 is motion.** Open on the most dramatic moving shot of the story (3D or animated), never a still story image with a slow zoom.
2. **Frame 0 has a big hook text** (2–6 words, Inter 800, top third), readable with sound off, on screen for the first ~2.5 s. Chips are not enough.
3. **First spoken sentence = the claim/question,** not the setting. Bad: "December ki subah, Delhi. Visibility pachaas meter." Good: "Ye plane bina runway dekhe utar raha hai."
4. **Question by 3 s** (spoken or on screen).
5. **Universal first line.** Regional topics (Delhi fog) need a first line anyone, anywhere, finds surprising; the region comes after.
6. Before building, write the first 3 s as a mini storyboard (frame 0 visual, hook text, first sentence) and check it against rules 1–5.

## 2. Beat spine and word budget

**Hard cap: 90 s for the finished reel (user rule, 2026-11-28; channel = 60SecStack).** The reference reels run 92–161 s; we deliberately don't. Budget words with the real narrator pace: Viraj at ×1.1 ≈ 2.9 words/s (≈ 260 words max); at 3.1 words/s ≈ 280 words max.

| Tier | Length | Words | Term cards | When |
|---|---|---|---|---|
| Tight (default) | 60–75 s | 175–215 | 2 | One clean mechanism + one twist |
| Standard | 75–90 s | 215–260 | 2–3 | Mechanism + twist + one extra layer |

No longer tiers. If the topic needs more, split it into a Part 2 or move the extra beats into the caption's arrow list.

| # | Beat | Share | Rules |
|---|---|---|---|
| 1 | Hook | 0–6 s, 18–25 words | **Sentence 1 (≤ 2.5 s) is the most surprising claim, tied to what is moving on screen** ("Ye plane bina runway dekhe utar raha hai."). Never open with time/place setup ("December ki subah, Delhi…"); setting comes in sentence 2–3. The curiosity gap must be stated by **3 s**. Then the micro-story in second person, one concrete number, and "Kyun?". No term, no brand, no greeting. See §1a. |
| 2 | Wrong belief / hard question | 6–15 s | "Sabko lagta hai…" then "Par…", or "Kyunki <system> ke saamne ek mushkil sawaal hai: …?" |
| 3 | Interview anchor | inside 10–30 s (or late, as the bridge) | One line. See §4 for honesty rules. |
| 4 | Naive designs fail | ~10% | "Agar X …, to … Aur agar …, to …" Each failure is a picture (people standing in the aisle). |
| 5 | Real design + first term | ~10% | "Isliye beech ka raasta nikaala gaya…" → "Ise kehte hain **X**." |
| 6 | Mechanism chain | ~45% | "Ab <system> ke andar chalte hain." Then repeat: image → consequence → "Ise X kehte hain." Keep terms 10–14 s apart. Put a concrete number in every step. |
| 7 | Re-hook | at 60–70% | "Ab aata hai sabse mazedaar hissa." / "Ab ek twist." / "Aur ek mazedaar baat pata hai?" Save the best fact (history, scale, sale-day numbers) for here. |
| 8 | CS bridge + callback | ~12% | "Computer mein bhi yahi … hota hai." → term. Then "Agli baar …, to yaad rakhna, …" Warm, one sentence. Optional one-line close: "Matlab …" |
| 9 | Ending | last 5–8 s | **End on the payoff or the dilemma, then hard-cut back to frame 0 (loop).** Hold the biggest reveal for here. A: "Ab <system> tumhara hai. …?" (no spoken "comment mein batao"). B: a keyword CTA only when the topic is **high-intent** (viewers clearly want the resource, e.g. a checklist for something they're about to do); then it's **on-screen text only** over the payoff line + caption + pinned comment. For curiosity topics, no CTA at all: people won't type, and the card itself reads as "the end" (user, 2026-11-29, lift reel). **No spoken sign-off, no spoken CTA, no recap** (user rule, 2026-11-29: they signal "it's over" and viewers leave). |

**No sign-off line.** (Changed 2026-11-29; earlier reels used "This is 60SecStack. The tech behind everyday things.") The brand lives in the header watermark and the caption. Spending the last 3 s on a sign-off tells viewers the reel is over.

## 3. Line rules

- 6–14 words per sentence. Mostly "X hua, to Y." Use the full stop as the breath.
- **tum / tumhara / tumhe**, never aap. Use the viewer's object possessively ("tumhara parcel").
- Hindi grammar, English technical nouns. Never translate a term people search in English (mutex, cache, batch job).
- Every term is introduced *after* the image it names: show → explain → "Ise kehte hain X."
- One story world per reel. Metaphors must live inside it (cupboard/table for storage/RAM).
- Numbers: use specific ones from research, and say them the way people say them ("pichhli raat aath baje", "55 crore se zyada").
- Banned: "dosto", "aaj hum baat karenge", "toh basically", "kya aap jaante hain", hype adjectives, outro recaps.
- A question line is followed by its answer within 2 sentences.
- Every 8–12 s needs either a new term, a number, a turn ("Par…") or a question. If a stretch has none, cut it.

## 4. Interview anchor: honesty rule

The references name exact interviews ("Blinkit SDE 1"). Only do that with a source (a Glassdoor, LeetCode Discuss or published-interview link) in the concept sheet. Otherwise use:

- "System design interviews mein ye classic sawaal hai: <X> design karo."
- or "Big tech interviews mein ye sawaal baar-baar aata hai."

## 5. Delivering the script

Give the user three things per chosen version:

1. **Beat table** (for review): `# | time est | register (W/S/D) | VO line (Roman Hinglish) | on-screen text (chips/cards) | visual`.
2. **Roman Hinglish VO** (for reading and approval).
3. **`vo.marked.txt`** (for ElevenLabs and alignment): Hindi words in **Devanagari**, English technical words in **Latin**, with cue markers:
   - `{b:<beatId>}` at the start of each beat
   - `{c:<cueId>}` right before every word that triggers on-screen text (chips, term cards, numbers, kickers)

   Then run `cue_align.py prep` to produce `vo.elevenlabs.txt` (markers stripped) for the user to paste.

Why Devanagari: ElevenLabs' multilingual models pronounce Hindi far more naturally from Devanagari than from Roman spellings ("kaante", "gend", "taala" get anglicised otherwise). English terms stay in Latin so they are spoken as English. If the user prefers Roman input, keep a Roman copy, but cue alignment then matches less reliably.

ElevenLabs formatting inside the text:

- A full stop for each breath. Use `…` for a slower dramatic pause before a reveal ("Wo waqt hai… chart.").
- Write numbers the way they should be said: "40 मिनट", "पचपन करोड़", "SDE 2".
- Spell acronyms as letters when they are spoken as letters: "T T E", "R A C" if the model reads them as words. Test once.
- One paragraph per beat. This gives natural longer pauses between beats.
