# Gemini image prompts · lift-call-drop

Save every result in this folder with the exact file name given. Use 9:16 portrait (1080×1920 or larger) for all scenes.

## Style lock (already inside every prompt below, don't change it)

flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542), slightly exaggerated expressive face, simple background, no text, no letters, no logos, no watermark

---

## 0 · character_sheet.png (generate first)

> Character turnaround sheet of one cartoon character on a plain light grey background: front view, three-quarter view and side view, standing, full body, same scale. An Indian man in his mid-20s, slim build, short neat black hair, light stubble, warm brown skin, light-blue office shirt with sleeves rolled to the elbows, dark navy trousers, black shoes, a dark blue ID lanyard around his neck, holding a black smartphone. Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette with warm skin tones, slightly exaggerated expressive face, no text, no letters, no logos, no watermark. 16:9.

Check before moving on: the same face and outfit in all three views. Regenerate until you like him; every other image depends on this one.

## 1 · L1.png (attach character_sheet.png)

> Use the character from the attached sheet exactly (same face, hair, shirt, lanyard). Vertical 9:16 scene inside a small office lift in the evening: brushed steel walls, a warm yellow ceiling light, a small digital floor display above the doors showing a glowing amber number, and the steel doors sliding closed in the foreground at the edges of the frame. He stands in the middle, phone pressed to his ear, relaxed and listening, slight smile. Medium shot from the waist up, camera at chest height. Leave the top 15% of the image calm and empty (the lift ceiling). Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542), slightly exaggerated expressive face, no text, no letters, no logos, no watermark.

## 2 · L2.png (attach L1.png; edit it, don't start fresh)

> Edit this image. Keep the lift, the lighting, the camera angle, the framing and the character exactly the same. Only change his pose and expression: he holds the phone slightly away from his ear, eyebrows raised and frowning, mouth open as if saying "hello? hello?", confused. Same flat 2D cartoon style, no text.

## 3 · L3.png (attach L1.png; edit it)

> Edit this image. Keep the lift, the lighting, the camera angle, the framing and the character exactly the same. Only change his pose and expression: he holds the phone in front of his face with both hands, staring at the screen, annoyed and disappointed, shoulders slightly slumped. The phone screen faces him (we see the back of the phone). Same flat 2D cartoon style, no text.

## 4 · L4.png (attach character_sheet.png and L1.png)

> Use the same character and the same flat 2D cartoon style as the attached images. Vertical 9:16 scene: the same steel office lift seen from the corridor outside, doors fully open, warm light inside. He steps out of the lift towards the camera, phone at his ear, relieved, with a small warm smile, as if the call just came back. The office corridor is in calm navy-blue tones with one warm wall lamp. Full body, slightly low camera. Leave the top 15% of the image calm and empty. No text, no letters, no logos, no watermark.

## 5 · P1.png (attach character_sheet.png)

> Use the character from the attached sheet exactly. Vertical 9:16 scene in a dim underground basement parking: grey concrete pillars, a low concrete ceiling with pipes, a few parked cars in shadow, cool blue-grey light with one warm tube light. He stands beside a pillar, phone at his ear, frustrated, one hand on his forehead. Medium-wide shot, character in the middle third, lots of calm dark space in the top 15% and bottom 25% of the image (text will go there). Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542), no text, no letters, no logos, no watermark.

---

## Tips

- L2 and L3 must be **edits of L1**, not new images. That keeps the background identical, so switching between them looks like he's moving instead of the scene jumping.
- If Gemini adds any text, numbers on the floor display, or a watermark, ask it: "remove all text and numbers". I draw the floor number and all labels in code.
- If an image comes out square, ask it to "extend to 9:16 portrait".
