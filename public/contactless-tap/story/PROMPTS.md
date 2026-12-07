# Gemini image prompts · contactless-tap

Save every result in this folder (`public/contactless-tap/story/`) with the exact file name given. Use 9:16 portrait (1080×1920 or larger) for all scenes.

## Style lock (already inside every prompt below, don't change it)

flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542), slightly exaggerated expressive faces, simple background, no text, no letters, no logos, no watermark

---

## 0 · character_sheet.png (generate first)

> Character turnaround sheet of two cartoon characters on a plain light grey background, each shown in front view, three-quarter view and side view, standing, full body, same scale. Character 1 "the commuter": an Indian man in his mid-20s, slim, short neat black hair, warm brown skin, a mustard-yellow hoodie, blue jeans with a visible back pocket, white sneakers, a black backpack on one shoulder, wired earphones. Character 2 "the pickpocket": an Indian man in his 30s, wiry, thin moustache, a dark grey cap pulled low, a faded olive jacket over a dark t-shirt, shifty sideways eyes, holding a small black handheld card machine (a palm-sized payment terminal with a tiny screen). Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette with warm skin tones, slightly exaggerated expressive faces, no text, no letters, no logos, no watermark. 16:9.

Check before moving on: same faces and outfits in all views. Every other image depends on this one.

## 1 · M1.png (attach character_sheet.png)

> Use both characters from the attached sheet exactly (same faces, clothes). Vertical 9:16 scene inside a packed Indian metro coach at rush hour: steel grab poles, overhead hand straps, blue-grey seats, a crowd of passengers squeezed together in soft background tones. The commuter stands in the middle of the frame with his back three-quarters to us, holding an overhead strap, looking at his phone, unaware. Right behind him, the pickpocket leans in and slyly holds the small black card machine a few centimetres from the commuter's jeans back pocket, a sneaky grin. The back pocket and the card machine are clearly visible in the middle third of the image. Camera at waist height, medium shot. Leave the top 15% of the image calm and empty (the coach ceiling). Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones and one warm lamp accent (#F5C542), slightly exaggerated expressive faces, no text, no letters, no logos, no watermark.

## 2 · M2.png (attach M1.png; edit it, don't start fresh)

> Edit this image. Keep the metro coach, the crowd, the lighting, the camera angle, the framing and both characters exactly the same. Only change the poses and expressions: the commuter turns his head over his shoulder and looks down at his back pocket, eyebrows raised, suspicious; the pickpocket freezes mid-move, eyes wide, caught, the card machine still near the pocket. Same flat 2D cartoon style, no text.

## 3 · O1.png (attach character_sheet.png)

> Use the pickpocket from the attached sheet exactly (same face, cap, jacket). Vertical 9:16 scene: he sits alone in a dim cramped room at night, a cheap phone pressed to his ear, putting on a fake friendly smile as if sweet-talking someone on a call, a notepad and pen in front of him, a single warm desk lamp (#F5C542) lighting his face, dark navy shadows around. Medium shot, character in the middle third, calm dark empty space in the top 15% and bottom 25% of the image (text will go there). Flat 2D cartoon illustration, bold clean black outlines, flat cel colours with one soft shadow tone, muted navy and denim-blue palette (#1E3A66, #2F5597, #3E6DB5) with warm skin tones, slightly exaggerated expressive face, no text, no letters, no logos, no watermark.

---

## Tips

- M2 must be an **edit of M1**, not a new image, so the cut between them reads as motion.
- If Gemini adds text, numbers or a logo on the card machine screen, ask: "remove all text and numbers". I draw every label in code.
- If an image comes out square, ask it to "extend to 9:16 portrait".
- Keep the Gemini originals; I move them to `story/raw/` and remove the sparkle mark.
