/**
 * Why airport security makes you take the laptop out (studio look, Loop Ending).
 * Sets along x: A scanner (0) → B dual-energy bench + colour samples (8–15) →
 * C exploded laptop (18) → D CT gantry (26). The last shot returns to the hook framing
 * with the same scan sweep, so the replay continues the sentence "sawaal wahi rahega —".
 */
import { ThreeCanvas } from "@remotion/three";
import { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/laptop-xray/captions.json";
import { StylishCaptions } from "../kit/StylishCaptions";
import { phraseFrame } from "../kit/timing";
import { SfxCue, SoundEffects } from "../kit/SoundEffects";
import { CalloutSpec, Callouts } from "../kit/three/Callout";
import { CameraRig } from "../kit/three/CameraRig";
import { makeCameraTrack, Shot, Vec3 } from "../kit/three/cameraTrack";
import { LookEffects, LookEnvironment, LOOKS } from "../kit/three/looks";
import { SceneHeader } from "../kit/three/SceneHeader";
import {
  Apple,
  Backpack,
  BELT_Y,
  Belt,
  Blade,
  Bottle,
  clamp,

  CTGantry,
  DualBench,
  EnableClipping,
  GlassJar,
  Keys,
  LAP_BASE_Y,
  LaptopExploded,
  LaptopStand,
  Plinth,
  ramp,
  RayCurtain,
  SLAB_Y,
  Tray,
  Tunnel,
  win,
  X_CT,
  X_DUAL,
  X_LAP,
  X_SCAN,
  XC,
} from "./laptop-xray/props";

const W = words as Caption[];
const F = (p: string, n = 1) => phraseFrame(W, p, n);
export const DURATION = 2239 + 8; // last word ends 74.62 s; hard cut ≤ 0.3 s after it (loop)

const LOOK = LOOKS.studio;
const SPEC = { fov: LOOK.fov, width: 1080, height: 1920 };
const KEYWORDS = ["X-ray", "andha", "Dual-Energy", "organic", "explosives", "lithium battery", "motherboard", "deewar", "CT scanner", "3D model"];
const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";
const SANS = "Inter, 'Segoe UI', system-ui, sans-serif";

const T = {
  kyunki: F("Kyunki"),
  screen: F("Screen pe"),
  kaala: F("sab kaala"),
  aur: F("Aur naye"),
  pehle: F("Pehle samjho"),
  ise: F("Ise kehte"),
  doBeams: F("Do beams"),
  jo: F("Jo cheez"),
  orange: F("Orange matlab"),
  green: F("Green matlab"),
  blue: F("Blue matlab"),
  problem: F("Par yahan"),
  angle: F("Machine ek hi"),
  flat: F("Upar se neeche"),
  open: F("Ab laptop"),
  battery: F("Sabse neeche"),
  board: F("Upar copper"),
  body: F("Aur sab ke"),
  teen: F("Teen layer"),
  deewar: F("deewar"),
  neeche: F("Uske neeche"),
  tray: F("Isliye laptop"),
  badla: F("Toh naye"),
  ct: F("CT scanner"),
  model: F("3D model"),
  officer: F("Officer"),
  virt: F("virtually"),
  matlab: F("Matlab bag"),
  kholti: F("kholti"),
  outro: F("Par jab"),
  sawaal: F("sawaal"),
};

// ---- Scan sweep (same function at the start and the end → seamless loop) --------------
const SWEEP_V = 0.0095;
const beamXAt = (f: number) => {
  if (f >= T.outro) return Math.max(-0.95, 0.1 + SWEEP_V * (f - DURATION));
  return Math.min(1.25, 0.1 + SWEEP_V * f);
};

// ---- Shots -------------------------------------------------------------------------------
const HOOK: Shot = { from: 0, pos: [1.6, 3.0, 3.6], target: [0.05, 0.65, 0], drift: [-0.25, -0.12, -0.3] };
const SC = X_DUAL + 2.6;
const SAMPLE_X = [SC, SC + 2.2, SC + 4.4];
const SHOTS: Shot[] = [
  HOOK,
  // "Kyunki laptop ke neeche, X-ray andha hai" — push in over the laptop half
  { from: T.kyunki - 6, pos: [0.9, 2.5, 2.0], target: [0.15, 0.6, -0.05], drift: [-0.1, -0.1, -0.15] },
  // "Screen pe bag orange, green, blue" — top-down X-ray view, bag long axis vertical
  { from: T.screen - 8, pos: [1.15, 4.6, 0.02], target: [0.02, 0.5, 0], drift: [0.05, -0.4, 0] },
  // "Par laptop ke neeche — sab kaala" — push in on the dark slab
  { from: T.kaala - 6, pos: [0.65, 2.85, 0.01], target: [0.1, 0.5, -0.04], drift: [0.03, -0.2, 0] },
  // "naye airports pe ye rule khatam" — whip to the CT ring (teaser)
  { from: T.aur - 6, pos: [X_CT + 3.2, 2.6, 4.8], target: [X_CT, 1.25, 0], drift: [-0.3, -0.1, -0.2], moveFrames: 18 },
  // "Pehle samjho … kya plastic hai, kya metal?" — dual-energy bench
  { from: T.pehle - 8, pos: [X_DUAL + 0.6, 2.3, 7.4], target: [X_DUAL, 1.85, 0], drift: [0.3, 0.1, -0.4], moveFrames: 20 },
  // "Dual-Energy X-ray"
  { from: T.ise - 6, pos: [X_DUAL + 1.5, 2.9, 5.2], target: [X_DUAL, 1.9, 0], drift: [-0.2, 0, -0.2] },
  // "Do beams, ek kamzor, ek tez"
  { from: T.doBeams - 6, pos: [X_DUAL - 1.0, 2.3, 5.0], target: [X_DUAL, 2.0, 0], drift: [0.3, -0.1, -0.2] },
  // "Jo cheez jitna rokti hai … ratio" — low, slab + detector
  { from: T.jo - 6, pos: [X_DUAL + 0.7, 1.2, 4.0], target: [X_DUAL, 0.9, 0], drift: [-0.2, 0.05, -0.2] },
  // ORANGE / GREEN / BLUE samples
  { from: T.orange - 8, pos: [SAMPLE_X[0] + 0.5, 1.75, 2.8], target: [SAMPLE_X[0], 1.08, 0], drift: [-0.25, 0, -0.15] },
  { from: T.green - 8, pos: [SAMPLE_X[1] + 0.5, 1.75, 2.8], target: [SAMPLE_X[1], 1.1, 0], drift: [-0.25, 0, -0.15] },
  { from: T.blue - 8, pos: [SAMPLE_X[2] + 0.5, 1.75, 2.8], target: [SAMPLE_X[2], 1.05, 0], drift: [-0.25, 0, -0.15] },
  // "Par yahan ek problem hai" — back to the scanner, front view
  { from: T.problem - 8, pos: [0.3, 1.5, 6.4], target: [0, 0.9, 0], drift: [-0.2, 0, -0.3], moveFrames: 24 },
  // "Machine ek hi angle se dekhti hai" — fan of rays from one point
  { from: T.angle - 6, pos: [-0.5, 1.6, 6.0], target: [0, 0.95, 0], drift: [0.3, 0, -0.2] },
  // "ek flat image mein dab jaata hai" — high 3/4 to watch the squash
  { from: T.flat - 6, pos: [0.9, 3.4, 2.4], target: [0.05, 0.5, 0], drift: [0.15, 0.3, -0.4] },
  // "Ab laptop ko khol ke dekho" — exploded laptop set
  { from: T.open - 8, pos: [X_LAP + 2.4, 3.0, 6.2], target: [X_LAP, 1.7, 0], drift: [-0.3, 0, -0.2], moveFrames: 24 },
  { from: T.battery - 6, pos: [X_LAP + 1.3, 1.45, 2.9], target: [X_LAP, 0.85, 0], drift: [-0.25, 0, 0] },
  { from: T.board - 6, pos: [X_LAP - 1.1, 2.05, 2.9], target: [X_LAP, 1.32, 0], drift: [0.25, 0, 0] },
  { from: T.body - 6, pos: [X_LAP + 1.0, 3.0, 3.8], target: [X_LAP, 2.3, 0], drift: [-0.2, -0.1, 0] },
  // "Teen layer metal … deewar" — wide, rays from above
  { from: T.teen - 6, pos: [X_LAP + 2.2, 2.7, 5.4], target: [X_LAP, 1.4, 0], drift: [-0.3, 0, -0.3] },
  // "Uske neeche jo bhi rakha ho" — low side view under the laptop
  { from: T.neeche - 8, pos: [X_LAP + 2.4, 1.6, 6.0], target: [X_LAP, 0.95, 0], drift: [-0.2, 0, -0.2] },
  // "Isliye laptop alag tray mein" — back to the scanner, looking down the belt
  { from: T.tray - 8, pos: [-5.4, 3.4, 0.5], target: [-1.0, 0.5, 0], drift: [0.35, -0.1, 0], moveFrames: 24 },
  // "Toh naye airports pe kya badla?" — CT gantry
  { from: T.badla - 8, pos: [X_CT + 2.8, 2.3, 4.2], target: [X_CT, 1.3, 0], drift: [-0.3, 0, -0.2], moveFrames: 22 },
  // "CT scanner bag ke chaaron taraf ghoomkar"
  { from: T.ct - 6, pos: [X_CT - 1.2, 1.6, 3.6], target: [X_CT - 0.4, 1.2, 0], drift: [0.2, 0, -0.2] },
  // "3D model bana deta hai" — the bag rises out of the ring as a 3D X-ray model
  { from: T.model - 6, pos: [X_CT + 0.8, 4.3, 5.2], target: [X_CT, 3.4, 0], drift: [-0.2, 0, -0.2] },
  // "Officer screen pe bag ghuma sakta hai … laptop virtually hata"
  { from: T.officer - 6, pos: [X_CT + 0.3, 4.6, 4.2], target: [X_CT, 3.55, 0.2], drift: [0, 0, -0.1] },
  // "Matlab bag ab machine kholti hai"
  { from: T.matlab - 6, pos: [X_CT + 0.5, 4.8, 5.6], target: [X_CT, 3.55, 0.2], drift: [0, 0, 0.3] },
  // Loop: back to the hook framing; the drift ends exactly on frame 0's pose.
  {
    from: T.outro - 8,
    pos: [HOOK.pos[0] - (HOOK.drift ?? [0, 0, 0])[0] * 1.6, HOOK.pos[1] - (HOOK.drift ?? [0, 0, 0])[1] * 1.6, HOOK.pos[2] - (HOOK.drift ?? [0, 0, 0])[2] * 1.6],
    target: HOOK.target,
    drift: [(HOOK.drift ?? [0, 0, 0])[0] * 1.6, (HOOK.drift ?? [0, 0, 0])[1] * 1.6, (HOOK.drift ?? [0, 0, 0])[2] * 1.6],
    moveFrames: 22,
  },
];
const poseAt = makeCameraTrack(SHOTS, DURATION);

// ---- World -------------------------------------------------------------------------------
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = beamXAt(frame);
  const beamOn = beamX > -0.94 && beamX < 1.0 ? 1 : 0;

  // Set A bag
  const inTray = win(frame, T.tray, T.outro);
  const laptopOut = inTray ? ramp(frame, T.tray + 6, T.tray + 40) : 0;
  const squash = win(frame, T.problem, T.open + 30) ? ramp(frame, F("dab jaata") - 8, F("dab jaata") + 14) : 0;
  const fan = win(frame, T.angle - 4, T.open) ? ramp(frame, T.angle - 4, T.angle + 8) : 0;
  const bladeFound = inTray ? ramp(frame, F("bag bhi") - 2, F("bag bhi") + 10) : 0;

  // Set B
  const beams = ramp(frame, F("Dual-Energy") - 4, F("Dual-Energy") + 10);
  const through = ramp(frame, T.jo + 6, T.jo + 30);
  const slabGlow = ramp(frame, F("material") - 4, F("material") + 10);
  const sx = (at: number) => ramp(frame, at - 2, at + 10);
  const spin = frame * 0.015;
  const bob = (k: number) => 0.015 * Math.sin(frame * 0.08 + k);
  const flicker = 0.88 + 0.12 * Math.sin(frame * 0.45);

  // Set C
  const explode = ramp(frame, T.open + 6, T.open + 38) * (1 - ramp(frame, T.teen, T.teen + 24));
  const hl = {
    battery: win(frame, F("lithium") - 4, T.board) ? ramp(frame, F("lithium") - 4, F("lithium") + 8) : 0,
    board: win(frame, F("copper") - 4, T.body) ? ramp(frame, F("copper") - 4, F("copper") + 8) : 0,
    body: win(frame, F("aluminium") - 4, T.teen + 14) ? ramp(frame, F("aluminium") - 4, F("aluminium") + 8) : 0,
  };
  const dark = ramp(frame, T.deewar - 4, T.deewar + 8);
  const rays = ramp(frame, F("X-ray ke liye") - 4, T.deewar + 2);
  const bladeC = ramp(frame, T.neeche, T.neeche + 10) * (1 - 0.92 * ramp(frame, F("parchhai") - 2, F("gayab") + 6));
  const shadow = ramp(frame, F("parchhai") - 6, F("parchhai") + 10);

  // Set D bag: teaser pass, then the real scan → lift → rotate → virtual unpack
  let dPos: Vec3 = [X_CT + 1.6, BELT_Y, 0];
  let dSplit: number | null = X_CT;
  let dRot = 0;
  let dX = 0;
  if (frame < T.badla) {
    dPos = [X_CT + 0.9 - Math.min(Math.max(0, frame - T.aur), 150) * 0.011, BELT_Y, 0];
  } else {
    const pass = interpolate(frame, [T.badla, T.model], [X_CT + 1.6, X_CT - 0.8], clamp);
    const lift = interpolate(frame, [T.model - 2, T.model + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    dPos = [pass + (X_CT - pass) * lift, BELT_Y + lift * 2.9, 0];
    if (lift > 0) dSplit = null;
    const spinA = Math.max(0, frame - T.model) * 0.012;
    const spinB = Math.max(0, frame - F("ghuma")) * 0.035;
    dRot = Math.min(spinA + spinB, 999);
    dX = lift;
  }
  const dLaptop = ramp(frame, T.virt - 2, T.virt + 24);
  const dExplode = ramp(frame, T.kholti - 10, T.kholti + 16);
  const ctSpin = 1;

  return (
    <group>
      <EnableClipping />
      {/* Set A */}
      <Belt x={X_SCAN - 0.5} len={9} frame={frame} />
      <Tunnel beamX={beamX} beamOn={beamOn} fan={fan} />
      {inTray && <Tray position={[-2.2, BELT_Y, 0]} />}
      <Backpack
        position={[X_SCAN, BELT_Y, 0]}
        state={{
          split: beamX,
          squash,
          laptopOut,
          laptopTo: [-2.2, 0.06, 0],
          laptopClarity: laptopOut > 0.97 ? 1 : 0,
          bladeFound,
        }}
      />

      {/* Set B */}
      <DualBench beams={beams * flicker} through={through} slabGlow={slabGlow} />
      <Plinth position={[SAMPLE_X[0], 0, 0]} />
      <group position={[SAMPLE_X[0] - 0.14, 0.99 + bob(0), 0.05]}>
        <Apple xray={false} opacity={1 - sx(T.orange)} />
        <Apple xray opacity={sx(T.orange)} />
      </group>
      <group position={[SAMPLE_X[0] + 0.12, 0.98 + bob(1), -0.1]} rotation={[0, 0.5 + spin, 0]}>
        <Bottle xray={false} opacity={1 - sx(T.orange)} length={0.42} r={0.065} />
        <Bottle xray opacity={sx(T.orange)} length={0.42} r={0.065} />
      </group>
      <Plinth position={[SAMPLE_X[1], 0, 0]} />
      <group position={[SAMPLE_X[1], 0.9 + bob(2), 0]} rotation={[0.08 * Math.sin(frame * 0.05), 0, 0]}>
        <GlassJar xray={false} opacity={1 - sx(T.green)} scale={2} />
        <GlassJar xray opacity={sx(T.green)} scale={2} />
      </group>
      <Plinth position={[SAMPLE_X[2], 0, 0]} />
      <group position={[SAMPLE_X[2] - 0.1, 0.93 + bob(3), 0]} rotation={[0, spin, 0]} scale={1.8}>
        <Keys xray={false} opacity={1 - sx(T.blue)} />
        <Keys xray opacity={sx(T.blue)} />
      </group>
      <group position={[SAMPLE_X[2] + 0.12, 0.93 + bob(4), 0.12]} rotation={[0, -spin, 0]} scale={1.8}>
        <Blade xray={false} opacity={1 - sx(F("blade"))} />
        <Blade xray opacity={sx(F("blade"))} />
      </group>

      {/* Set C */}
      <LaptopStand />
      <LaptopExploded frame={frame} explode={explode} hl={hl} dark={dark} />
      <RayCurtain t={rays} stopY={LAP_BASE_Y + 0.24} floorY={0.3} />
      {bladeC > 0.01 && (
        <group position={[X_LAP, 0.33, 0]} scale={2.4}>
          <Blade xray opacity={bladeC} />
        </group>
      )}
      {shadow > 0.01 && (
        <mesh position={[X_LAP, 0.5, 0]}>
          <boxGeometry args={[1.5, 0.4, 1.0]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.55 * shadow} depthWrite={false} />
        </mesh>
      )}

      {/* Set D */}
      <Belt x={X_CT} len={4.5} frame={frame} />
      <CTGantry frame={frame} spin={ctSpin} />
      {dX > 0.01 && (
        <mesh position={[X_CT, BELT_Y + 2.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.0, 64]} />
          <meshBasicMaterial color="#6FC3E8" transparent opacity={0.6 * dX} toneMapped={false} />
        </mesh>
      )}
      <Backpack
        position={dPos}
        rotY={dRot}
        state={{
          split: dSplit,
          xray: dSplit === null ? 1 : 0,
          laptopOut: dLaptop,
          laptopTo: [0.08, 0.3, 1.05],
          laptopGhost: true,
          explode: dExplode,
        }}
      />
    </group>
  );
};

// ---- Overlays ----------------------------------------------------------------------------
const pop = (frame: number, at: number) => interpolate(frame, [at - 2, at + 6], [1.35, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });

/** Big hook headline: on frame 0, and back on "sawaal" so the last frame matches the first. */
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const early = frame < T.screen;
  const late = frame >= T.sawaal - 4;
  if (!early && !late) return null;
  const o = early ? 1 - ramp(frame, T.screen - 12, T.screen) : ramp(frame, T.sawaal - 4, T.sawaal + 4);
  return (
    <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: LOOK.ink, letterSpacing: "-0.01em", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
        LAPTOP <span style={{ color: LOOK.accent.primary }}>BAHAR</span> KYUN?
      </div>
    </div>
  );
};

type ChipSpec = { from: number; to: number; text: string; sub?: string; color: string; size?: number; top?: number };
const Chip: React.FC<ChipSpec> = ({ from, to, text, sub, color, size = 64, top = 320 }) => {
  const frame = useCurrentFrame();
  if (!win(frame, from - 2, to)) return null;
  const s = pop(frame, from);
  const o = 1 - ramp(frame, to - 8, to);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ transform: `scale(${s})`, background: "rgba(11,12,14,0.82)", border: `4px solid ${color}`, color, fontFamily: MONO, fontWeight: 800, fontSize: size, padding: "10px 30px", letterSpacing: "0.04em" }}>
        {text}
      </div>
      {sub && <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 600, fontSize: 38, color: LOOK.ink, background: "rgba(11,12,14,0.7)", padding: "6px 18px" }}>{sub}</div>}
    </div>
  );
};

/** Three swatches pop in as "orange, green, blue" is spoken. */
const Legend: React.FC = () => {
  const frame = useCurrentFrame();
  if (!win(frame, F("orange") - 2, T.aur)) return null;
  const o = 1 - ramp(frame, T.aur - 8, T.aur);
  const items: [string, string, number][] = [
    ["ORANGE", XC.organic, F("orange")],
    ["GREEN", XC.mixed, F("green")],
    ["BLUE", XC.metal, F("blue")],
  ];
  return (
    <div style={{ position: "absolute", top: 320, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, opacity: o }}>
      {items.map(([k, c, at]) => {
        const t = ramp(frame, at - 2, at + 5);
        return (
          <div key={k} style={{ opacity: t, transform: `scale(${pop(frame, at)})`, display: "flex", alignItems: "center", gap: 12, background: "rgba(11,12,14,0.82)", padding: "10px 18px" }}>
            <div style={{ width: 38, height: 38, background: c, boxShadow: `0 0 24px ${c}` }} />
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: c }}>{k}</div>
          </div>
        );
      })}
    </div>
  );
};

/** LOW ÷ HIGH readout on the dual-energy bench. */
const RatioCard: React.FC = () => {
  const frame = useCurrentFrame();
  const a = F("ratio") - 2;
  if (!win(frame, T.jo + 6, T.orange - 4)) return null;
  const o = 1 - ramp(frame, T.orange - 12, T.orange - 4);
  const lowW = 100 - 75 * ramp(frame, T.jo + 6, T.jo + 30);
  const highW = 100 - 22 * ramp(frame, T.jo + 6, T.jo + 30);
  const showRatio = ramp(frame, a, a + 8);
  const bar = (label: string, w: number, c: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
      <div style={{ width: 120, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: c }}>{label}</div>
      <div style={{ flex: 1, height: 26, background: "rgba(255,255,255,0.1)" }}>
        <div style={{ width: `${w}%`, height: "100%", background: c, boxShadow: `0 0 18px ${c}` }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 310, left: 120, right: 120, opacity: o, background: "rgba(11,12,14,0.82)", padding: "22px 28px", border: "2px solid rgba(255,255,255,0.15)" }}>
      <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.2em", color: LOOK.ink, opacity: 0.7, marginBottom: 14 }}>DETECTOR</div>
      {bar("LOW", lowW, XC.low)}
      {bar("HIGH", highW, XC.high)}
      <div style={{ opacity: showRatio, marginTop: 8, fontFamily: MONO, fontWeight: 800, fontSize: 44, color: LOOK.accent.primary }}>LOW ÷ HIGH → MATERIAL</div>
    </div>
  );
};

const CHIPS: ChipSpec[] = [
  { from: T.aur + 2, to: T.pehle - 2, text: "NEW: CT SCANNER", color: LOOK.accent.secondary },
  { from: F("Dual-Energy") - 2, to: T.jo + 4, text: "DUAL-ENERGY X-RAY", color: LOOK.accent.primary, size: 66 },
  { from: T.orange, to: T.green, text: "ORANGE = ORGANIC", sub: "khaana · plastic · explosives", color: XC.organic },
  { from: T.green, to: T.blue, text: "GREEN = MIXED", sub: "glass · aluminium", color: XC.mixed },
  { from: T.blue, to: T.problem - 2, text: "BLUE = METAL", sub: "chaabi · blade", color: XC.metal },
  { from: T.angle, to: T.flat - 2, text: "SIRF 1 ANGLE ↓", color: LOOK.accent.primary },
  { from: F("flat image") - 2, to: T.open - 4, text: "3D → FLAT IMAGE", color: LOOK.accent.primary },
  { from: T.teen, to: T.deewar - 2, text: "3 LAYERS METAL", color: LOOK.ink },
  { from: T.deewar - 2, to: T.neeche - 4, text: "DEEWAR", color: LOOK.accent.primary, size: 120 },
  { from: F("gayab") - 2, to: T.tray - 4, text: "GAYAB", color: LOOK.accent.bad, size: 96 },
  { from: T.tray + 4, to: T.badla - 4, text: "LAPTOP → ALAG TRAY", color: LOOK.accent.good },
  { from: T.ct - 2, to: T.model - 4, text: "CT SCANNER", color: LOOK.accent.secondary, size: 80 },
  { from: T.model, to: T.officer - 4, text: "3D MODEL", color: LOOK.accent.secondary },
  { from: F("ghuma") - 2, to: T.virt - 2, text: "360° GHUMAO", color: LOOK.accent.secondary },
  { from: T.virt, to: T.matlab - 4, text: "LAPTOP: VIRTUALLY OUT", color: LOOK.accent.secondary, size: 54 },
  { from: T.kholti - 2, to: T.outro - 4, text: "BAG KHOLTI HAI MACHINE", color: LOOK.accent.primary, size: 54 },
];

const lapTop = (e: number): Vec3 => [X_LAP + 0.7, LAP_BASE_Y + 0.17 + e, 0.45];
const CALLOUTS: CalloutSpec[] = [
  { from: T.kyunki + 10, to: T.screen - 10, label: "Laptop", point: [0.35, BELT_Y + 0.3, 0.2], dx: 150, dy: -170 },
  { from: T.kaala, to: T.aur - 6, label: "Neeche kya hai?", point: [0.2, BELT_Y + 0.31, -0.05], dx: -40, dy: -260 },
  { from: T.pehle + 4, to: T.ise - 4, label: "Plastic? Metal?", point: [X_DUAL + 0.3, SLAB_Y + 0.13, 0.3], dx: -60, dy: -240 },
  { from: F("kamzor") - 2, to: T.jo - 4, label: "LOW energy", point: [X_DUAL - 0.4, 2.4, 0], dx: -30, dy: -170 },
  { from: F("tez") - 2, to: T.jo - 4, label: "HIGH energy", point: [X_DUAL + 0.4, 2.4, 0], dx: 30, dy: -170 },
  { from: F("lithium") - 2, to: T.board - 4, label: "Lithium battery cells", point: [X_LAP + 0.46, LAP_BASE_Y + 0.08, 0.4], dx: -260, dy: -230 },
  { from: F("copper") - 2, to: T.body - 4, label: "Motherboard · copper pipe", point: [X_LAP - 0.3, LAP_BASE_Y + 0.75, -0.15], dx: 120, dy: -260 },
  { from: F("aluminium") - 2, to: T.teen - 4, label: "Aluminium body", point: lapTop(1.2), dx: -180, dy: -300 },
  { from: T.neeche + 8, to: F("gayab") - 4, label: "Blade", point: [X_LAP + 0.1, 0.36, 0.05], dx: 150, dy: -230 },
  { from: F("bag bhi"), to: T.badla - 6, label: "Ab dikha: blade", point: [0.12, BELT_Y + 0.1, -0.05], dx: 180, dy: -300 },
];

const SECTIONS = [
  { from: 0, label: "X-ray scanner" },
  { from: T.aur, label: "New airports" },
  { from: T.pehle, label: "Dual-energy" },
  { from: T.orange, label: "Colour code" },
  { from: T.problem, label: "Flat image" },
  { from: T.open, label: "Inside a laptop" },
  { from: T.teen, label: "The wall" },
  { from: T.tray, label: "Separate tray" },
  { from: T.badla, label: "CT scanner" },
  { from: T.outro, label: "X-ray scanner" },
];

// Sparse SFX: whooshes on the big set changes, pops on 3 reveals, one riser + impact on the payoff.
const SFX: SfxCue[] = [
  { at: T.aur - 8, sound: "whoosh-cinematic", volume: 0.6 },
  { at: T.pehle - 10, sound: "whoosh-fast", volume: 0.5 },
  { at: T.problem - 10, sound: "whoosh-fast", volume: 0.5 },
  { at: T.open - 10, sound: "whoosh-motion", volume: 0.55 },
  { at: T.tray - 10, sound: "whoosh-fast", volume: 0.5 },
  { at: T.badla - 10, sound: "whoosh-cinematic", volume: 0.6 },
  { at: T.outro - 10, sound: "swoosh-soft", volume: 0.5 },
  { at: F("Dual-Energy") - 2, sound: "pop-sharp", volume: 0.5 },
  { at: T.deewar - 2, sound: "pop-hard", volume: 0.6 },
  { at: F("gayab") - 2, sound: "pop-light", volume: 0.5 },
  { at: T.kholti - 40, sound: "riser-short", volume: 0.7 },
  { at: T.kholti - 2, sound: "impact-zoom" },
];

export const LaptopXrayReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: LOOK.bg }}>
    <Audio src={staticFile("laptop-xray/voiceover.mp3")} />
    <SoundEffects cues={SFX} />
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: LOOK.fov, near: 0.05, far: 200 }}>
      <CameraRig poseAt={poseAt} fov={LOOK.fov} />
      <LookEnvironment look={LOOK} />
      <World />
      <LookEffects look={LOOK} />
    </ThreeCanvas>
    <Callouts items={CALLOUTS} poseAt={poseAt} spec={SPEC} variant={LOOK.callout} color={LOOK.ink} plate={LOOK.plate} />
    <Headline />
    <Legend />
    <RatioCard />
    {CHIPS.map((c, i) => (
      <Chip key={i} {...c} />
    ))}
    <SceneHeader variant="bar" sections={SECTIONS} duration={DURATION} ink={LOOK.ink} accent={LOOK.accent.primary} />
    <StylishCaptions src="laptop-xray/captions.json" keywords={KEYWORDS} variant={LOOK.caption} accent={LOOK.accent.primary} />
  </AbsoluteFill>
);


