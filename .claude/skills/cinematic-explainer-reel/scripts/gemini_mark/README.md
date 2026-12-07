# Removing the Gemini sparkle from story stills

Gemini stamps a semi-transparent white 4-point star (alpha ≈ 0.5, ~96 px) at the bottom-right of every image. For 1536×2752 (9:16) outputs it is centred at (1424, 2640); for other sizes, measure first with a crop.

Put the untouched downloads in `public/<slug>/story/raw/`, then run these with `tools/whisper/.venv/Scripts/python -I <script> public/<slug>/story/raw public/<slug>/story` (needs numpy, pillow and opencv-python-headless in that venv):

1. `1_alpha_invert.py`: estimates the star's alpha mask from a scene whose background behind the star is flat (edit `"P1"` to that scene's name), then reverses the white blend: `bg = (obs − 255·a)/(1 − a)`. This is perfect for images Gemini generated fresh.
2. `2_patch_edits.py`: images made as **edits** of an already-stamped image carry a second, re-rendered star that the math can't fully undo. If the edit has the same background as its source (L2/L3 ← L1), copy the source's cleaned patch over it with a feathered mask.
3. `3_rebuild_flat.py`: for a different but flat background (two colour regions split by a straight edge, like L4's wall), fit the edge line and the two colour planes, and fill the star area.

Always check a 4–5× zoomed crop of the corner afterwards. Keep `raw/` so you can redo it.
