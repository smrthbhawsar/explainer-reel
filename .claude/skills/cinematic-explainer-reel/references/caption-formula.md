# Post caption, cover and hashtags

Write the publish kit to `renders/<slug>/` (next to `renders/<slug>.mp4`): `caption.txt`, `cover.png`, `grid.png` (1080×1440 crop of the cover, for the profile grid), `youtube.txt`, plus the DM handout text when the CTA is a keyword DM.

## Caption template (Instagram)

```
<Hook micro-story, 1–3 short sentences, ends with the question>. · <Series>

<Searchable Hinglish line> (<plain English gloss: "how X works">). Asli raaz: <the real design in one sentence>.

→ <term or number>: <1–2 sentence explanation in the reel's words>
→ <term>: <…>
→ <…one arrow per beat/term, in reel order…>

<Interview line, only if sourced in the concept sheet>

<Callback line: "Agli baar …, to yaad rakhna, …">

System design revise karne ke liye save kar lo.

<Version A: the dilemma question + "Comment mein batao.">
<Version B: "Poora flow ek page mein chahiye? Follow karo aur comment karo "<KEYWORD>", DM mein bhejta hoon. Aur us dost ko bhejo jo <specific person>.">

#tag1 #tag2 #tag3 #tag4

<search keyword line: 6–10 comma-separated phrases people type, Hinglish + English, lowercase>
```

Rules:

- Line 1 = the reel's opening words, so the caption preview repeats the hook.
- The arrow list is the reel as notes. It is what makes people save. Include every term card, in order.
- Every number in the caption is the same as in the reel and appears in the concept sheet's sources.
- **Hashtags (standing user rule):** max 5, all with real audiences. 2–3 topic tags people follow (e.g. #IRCTC #IndianRailways), 1 category (#systemdesign), 1 broad (#tech or #coding). No branding-only tags (never #HinglishTech).
- The search keyword line (as DevMonk does) helps Instagram search. Use plain phrases: "rac ticket, rac kya hai, waiting list confirm kaise hota hai, chart preparation".
- No emoji walls. 0–1 emoji, only on line 1 if it adds meaning (🚆).

## Example (from reference r4, rewritten for our brand shape)

```
Poora paisa diya. Ticket pe RAC. Aur side lower pe ek anjaan aadmi ke saath poori raat. Kyun? · How It Works

IRCTC mein RAC kaise kaam karta hai (how RAC works on Indian Railways). Asli raaz: RAC ek seat nahi, ek line hai, jo train chalne ke baad bhi aage badhti rehti hai.

→ RAC: ek side lower berth, do log. Har kisi ko baithne ki jagah pakki, aur berth khaali hote hi lene wala train mein hi hai
→ queue: har quota ki apni line. Sabse aage confirmed, phir RAC, phir waiting
→ state machine: har ticket waiting se RAC, aur RAC se confirmed ki taraf hi chalta hai
→ batch job: chart train chalne se lagbhag das ghante pehle banta hai
→ TTE ka handheld: koi confirmed passenger nahi aaya, to berth agle RAC ko

System design revise karne ke liye save kar lo.

Kabhi RAC pe poori raat baith ke gaye ho, ya beech raat mein poori berth mil gayi? Comment mein batao.

#IRCTC #IndianRailways #systemdesign #tech

rac ticket, rac kya hai, reservation against cancellation, waiting list, chart preparation, tte
```

## Cover (`cover.png`, 1080×1920)

- A frame from the most striking shot (usually the hook's human moment or the 3D hero shot), not a new design.
- Top third: a 2–4 word question in Inter 800, 110–130 px, white with one amber word ("BERTH KAISE MILI?").
- The `CineHeader` stays visible (series name + watermark).
- Make sure the centre 1080×1350 crop (grid view) still shows the question.
- Render it as a still composition (`<slug>-cover`), e.g. `npx remotion still <slug>-cover public/<slug>/publish/cover.png`.

## YouTube Shorts (`youtube.txt`)

- Title (≤ 70 chars): the hook question + topic keyword, e.g. "Platform khaali, phir bhi train outer pe kyun rukti hai? | Interlocking"
- Description: the first 2 caption paragraphs + the arrow list + 3 hashtags.
