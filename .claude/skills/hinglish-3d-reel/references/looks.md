# 3D looks — reference and choosing guide

All five are defined in `src/kit/three/looks.tsx` (`LOOKS`). Render a sample with
`npx remotion still LookTest-<look> out/stills/looktest-<look>.png --frame=60`.

| Look | Reference video | World | Captions | Callouts | Header |
|---|---|---|---|---|---|
| `clay` | "What if you didn't need a PS5…" (AI decompiling) | Light beige floor + grid, soft shadows, dark slate objects, one accent per stage (orange → blue → green) | `pill` — dark rounded box, spoken words white, upcoming grey | `leader` — bold label on light plate, underline, leader line | `stages` — rail with stage names (e.g. Compiled → Rebuilt → Verified) + `@60secstack` watermark (top-right, above the rail) |
| `neon` | "Hackers stole 10GB… through a FISH TANK" | Navy/black, fog, glowing cyan & orange light, light trails, bloom | `reveal` — white, upcoming dimmed, active word pops (**never underlined**) | `thin` — small white text, hairline, ring dot | `scene` — "— CASINO FLOOR" location name + `@60secstack` watermark (top-right) |
| `studio` | "Porsche has an EV with a 2-speed transmission" | Black studio, ceiling strip lights, glossy metal/clearcoat, orange then blue parts, cutaways | `reveal` | `thin` (use sparingly) | `bar` — slim progress pill + section name + `@60secstack` watermark (top-right) |
| `tactical` | "Call of Duty can show cheaters enemies that don't exist" | Foggy grey street, desaturated, characters, yellow/lime HUD | `boxed` — uppercase in dark HUD box | `bracket` — corner brackets + filled tag (◆ DECOY) | `tag` — "◇◆ FLAGGED VIEW" box + `@60secstack` watermark (top-right) |
| `clinical` | "How salicylic acid dissolves a clogged pore" (skincare & everyday science) | Warm alabaster/sage lab floor, soft studio rim light, glossy/translucent droplets & smooth cutaway cross-sections, coral → teal state shifts | `pill` | `leader` | `stages` — rail with stage names (e.g. Barrier → Penetration → Repair) + `@60secstack` watermark (top-right) |

## Choosing

| Topic feels like… | Look |
|---|---|
| Software/process pipeline, compilers, AI agents, data transformation, "how X is built", step-by-step stages | **clay** |
| Hacking, networks, security breaches, data flowing through infrastructure, mysteries, "inside the machine" | **neon** |
| Hardware/mechanical/product engineering: cars, EVs, motors, chips up close, cameras, phones, batteries, "how this part works" | **studio** |
| Games, anti-cheat, military/defence tech, surveillance, detection systems, "two views of the same scene" | **tactical** |
| Skincare, human biology, nutrition, medicine, everyday health & body mechanics | **clinical** |

When torn, prefer `clay` (cheapest to build, no models needed, always readable).

## Visual grammar per look (what makes each one read right)

**clay** — Defined by its **warm, tactile matte lighting, beige grid stage, soft shadows and
stage-by-stage accent progression** (orange → blue → green) — *not* by forcing every object or
character into a chunky cube. Isometric-ish high camera; canvas-texture text (hex bytes, code
sheets) is a big part of the visuals; accent colour marks "the thing being talked about"; a
robot arm/scanner/gate is a good "agent/process" metaphor; show transformation as objects
passing along a track through gates and changing colour.

Shapes match the topic:
- **Software, data, finance pipelines** → clean slabs, cards, and UI/code tiles (thin
  `RoundedBox`es with canvas textures), packets on a track.
- **People, vehicles, real-world objects** → smooth silhouettes: rounded capsules and turned
  forms (`CapsuleGeometry`, `LatheGeometry`, drei `RoundedBox` with a real bevel), or a real
  `<Model/>` (local library, Khronos, Quaternius, Mixamo) restyled via `restyle` to clay's matte
  palette (`look.base[0..2]`, `roughness` ≈ 0.7–0.9, `metalness` 0). **Never stack raw cubes into
  blocky Minecraft-style characters.**

**neon** — Low light, fog does the depth; glowing emissive edges (`emissive` + `toneMapped={false}`
for strong glow) and light pulses travelling along tube/cable paths (animate a small emissive
sphere or a dashed emissive segment along a `CatmullRomCurve3`); rings/halos on the floor
around important objects; move the camera *through* things (into a cable, under the floor).

**studio** — Hero object centred, slowly rotating or the camera orbiting; exploded views
(parts slide apart along an axis, then reassemble); cutaways (hide half the housing); colour
switch to show a state change (orange gear set → blue gear set when it "shifts"); gears must mesh:
`rotation = frame * k / teeth`.

**tactical** — Ground-level camera behind a figure, then high overhead "analysis" views;
characters from models (Khronos `CesiumMan`/`Fox`, Quaternius/Mixamo soldiers); skeleton/wireframe
overlays (thin lime lines between joint positions) to show "what the cheat sees"; split-screen
"NORMAL VIEW / FLAGGED VIEW" by rendering two `ThreeCanvas`es side by side or masking halves;
yellow bracket tags appear on targets.

**clinical** — Medical/dermatology lab aesthetic: macro camera gliding over and *into* smooth
cutaway cross-sections. **Never** chunky toy blocks or stacked-box characters. Strict rules:
- **No sharp-edged `BoxGeometry` for anything biological/organic.** Use smooth, high-segment
  primitives: `SphereGeometry` (48+ segments), `CapsuleGeometry`, `TubeGeometry` along a
  `CatmullRomCurve3` (vessels, hair follicles, nerves), `LatheGeometry` (pores, cups, funnels),
  or drei `RoundedBox` with a generous bevel radius (skin/tissue layers) — for skin
  cross-sections, pores, vessels and cells.
- **Warm tissue tones** for anatomical layers — soft peach (epidermis ≈ `#F2BFA4`), terracotta
  (dermis ≈ `#D98B6E`), cream (fat ≈ `#F3E2C6`) — so they feel warm and human, not sterile
  grey. Keep the `#F2F5F4` alabaster backdrop; state shifts go coral `#FF5A5F` (active
  ingredient, UV, inflammation, clog) → teal `#00A896` (hydration, repair, healthy) for
  ingredients, droplets and recovery.
- **Serums, moisture and lipid membranes** use `meshPhysicalMaterial` with `clearcoat={1}` and
  `roughness` 0.12–0.25 (optionally a little `transmission`) so they catch the look's
  `Lightformer` reflections.
- **Molecules, UV photons and active ingredients** are clusters of small spheres, photon beams
  (thin emissive cylinders/streaks) or ball-and-stick models — never a single cube.
- **Human figures, anatomy, posture** topics: always a smooth `<Model/>` (local library →
  auto-download), never primitive block figures.
- Sample: `LookTest-clinical` (rounded skin layers, clearcoat droplet, ball-and-stick molecule,
  follicle tube).
