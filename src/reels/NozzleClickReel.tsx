/**
 * Why a petrol pump nozzle clicks off by itself when the tank is full (studio look, Loop Ending).
 *
 * One set: a cutaway auto-shut-off nozzle (tilted, spout down) dipping into a glass filler
 * neck above a glass tank. The camera travels over the nozzle: tip (hook) → body → venturi
 * throat → air tube → sensing port → chamber/diaphragm → latch → valve, then back to the tip.
 * The fuel level rises at the same rate at the very end as on frame 0, so the replay continues
 * the sentence "Isiliye bina kisi sensor ke — tank full hote hi nozzle khud ruk jaata hai".
 */
import { ThreeCanvas } from "@remotion/three";
import { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/petrol-nozzle-click/captions.json";
import { StylishCaptions } from "../kit/StylishCaptions";
import { phraseFrame } from "../kit/timing";
import { SfxCue, SoundEffects } from "../kit/SoundEffects";
import { CalloutSpec, Callouts } from "../kit/three/Callout";
import { CameraRig } from "../kit/three/CameraRig";
import { makeCameraTrack, Shot, Vec3 } from "../kit/three/cameraTrack";
import { LookEffects, LookEnvironment, LOOKS } from "../kit/three/looks";
import { SceneHeader } from "../kit/three/SceneHeader";
import {
  C,
  clamp,
  EnableClipping,
  Nozzle,
  NozzleState,
  PORT_W,
  PORT_Y,
  ramp,
  SP,
  TANK,
  TankNeck,
  toWorld,
  win,
} from "./petrol-nozzle/props";

const W = words as Caption[];
const F = (p: string, n = 1) => phraseFrame(W, p, n);
export const DURATION = 1835 + 8; // last word ends 61.17 s; hard cut ≤ 0.3 s after it (loop)

const LOOK = LOOKS.studio;
const SPEC = { fov: LOOK.fov, width: 1080, height: 1920 };
const KEYWORDS = ["sensor", "Venturi", "effect", "vacuum", "air", "tube", "chhed", "diaphragm", "latch", "click", "Jhaag"];
const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";
const SANS = "Inter, 'Segoe UI', system-ui, sans-serif";

const T = {
  ruk: F("ruk"),
  andar: F("Andar koi"),
  na: F("Na chip"),
  chip: F("chip"),
  wire: F("wire"),
  battery: F("battery"),
  khol: F("khol"),
  andar2: F("Andar petrol"),
  patla: F("patla"),
  patle: F("Patle"),
  tez: F("tez"),
  pressure: F("pressure"),
  ise: F("Ise"),
  venturi: F("Venturi"),
  yahan: F("Yahan ek"),
  khinchaav: F("khinchaav"),
  par: F("Par ye"),
  yahan2: F("Yahan se"),
  air: F("air tube"),
  nok2: F("Nok pe"),
  usse: F("Usse"),
  bharta: F("bharta rehta"),
  jab: F("Jab tak"),
  ab: F("Ab asli"),
  tank2: F("Tank bharta"),
  doob: F("doob"),
  hawaBand: F("Hawa band"),
  vac: F("Vacuum ek"),
  wo: F("Wo rubber"),
  diaphragm: F("diaphragm"),
  kheench: F("kheench"),
  latch: F("latch"),
  spring: F("spring"),
  band: F("band kar"),
  wahi: F("Wahi"),
  click: F("click"),
  isiliye: F("Isiliye kabhi"),
  adhe: F("adhe"),
  jhaag: F("Jhaag"),
  dhak: F("dhak"),
  lagta: F("Nozzle ko lagta"),
  matlab: F("Matlab"),
  woBas: F("Wo bas"),
  outro: F("Isiliye bina"),
  bina: F("bina"),
};

// ---- Fuel level, trips and flows (pure functions of the frame) ---------------------------
const L0 = 1.15; // level on frame 0 (below the spout tip, so the falling stream shows)
const RATE = 0.0115; // rise per frame in the hook and in the loop-out
const L_FULL = 1.74;
const L_FLOW = 0.7;
const L_HALF = 0.36;
const LOOP_START = DURATION - (L0 - L_FLOW) / RATE;

const levelAt = (f: number): number => {
  if (f < 230) return Math.min(PORT_Y + 0.08, L0 + RATE * f);
  if (f < 248) return interpolate(f, [230, 248], [PORT_Y + 0.08, L_FLOW], clamp);
  if (f < T.tank2 + 4) return L_FLOW;
  if (f < 1440) return interpolate(f, [T.tank2 + 4, T.doob, T.doob + 24], [L_FLOW, PORT_Y + 0.01, L_FULL], clamp);
  if (f < 1640) return interpolate(f, [1440, 1462], [L_FULL, L_HALF], clamp);
  if (f < LOOP_START) return interpolate(f, [1640, 1662], [L_HALF, L_FLOW], clamp);
  return L0 - RATE * (DURATION - f);
};
const foamAt = (f: number): number =>
  win(f, T.jhaag - 4, 1652)
    ? interpolate(f, [T.jhaag - 4, T.dhak + 2, 1612, 1650], [L_HALF, PORT_Y + 0.1, PORT_Y + 0.1, L_HALF], clamp)
    : 0;

type Trip = { d: [number, number]; l: [number, number]; v: [number, number]; reset: [number, number] };
const TRIPS: Trip[] = [
  { d: [40, 46], l: [46, 50], v: [50, 55], reset: [212, 240] },
  { d: [T.kheench - 6, T.kheench + 8], l: [T.latch - 2, T.latch + 4], v: [T.band - 4, T.band + 4], reset: [1440, 1462] },
  { d: [T.dhak + 2, T.dhak + 7], l: [T.dhak + 7, T.dhak + 10], v: [T.dhak + 10, T.dhak + 14], reset: [1640, 1660] },
];
const stage = (f: number, k: "d" | "l" | "v") =>
  Math.max(...TRIPS.map((t) => ramp(f, t[k][0], t[k][1]) * (1 - ramp(f, t.reset[0], t.reset[1]))));
const vacAt = (f: number) =>
  Math.max(
    ramp(f, 37, 43) * (1 - ramp(f, 60, 95)),
    ramp(f, T.hawaBand, T.vac + 10) * (1 - ramp(f, T.band + 4, T.band + 30)),
    ramp(f, T.dhak, T.dhak + 6) * (1 - ramp(f, 1585, 1615)),
  );
const coveredAt = (f: number) => levelAt(f) >= PORT_Y || foamAt(f) >= PORT_Y;
const flowAt = (f: number) => 1 - stage(f, "v");
const airAt = (f: number) => (coveredAt(f) ? 0 : flowAt(f));

// Cumulative flow phases, so particles stop where they are when the valve shuts.
const FUEL_PHASE: number[] = [];
const AIR_PHASE: number[] = [];
{
  let fp = 0;
  let ap = 0;
  for (let f = 0; f <= DURATION; f++) {
    FUEL_PHASE.push(fp);
    AIR_PHASE.push(ap);
    fp += 0.045 * flowAt(f);
    ap += 0.03 * airAt(f);
  }
}

const band = (f: number, a: number, b: number, k = 8) => ramp(f, a - k, a + 2) * (1 - ramp(f, b - k, b));
const stateAt = (f: number): NozzleState => ({
  cut: ramp(f, T.khol - 6, T.khol + 14) * (1 - ramp(f, T.bina - 14, T.bina + 4)),
  fuelPhase: FUEL_PHASE[Math.max(0, Math.min(DURATION, f))],
  airPhase: AIR_PHASE[Math.max(0, Math.min(DURATION, f))],
  flow: flowAt(f),
  air: airAt(f),
  vac: vacAt(f),
  diaph: stage(f, "d"),
  latch: stage(f, "l"),
  valve: stage(f, "v"),
  venturi: Math.max(band(f, T.patla, T.par + 20), band(f, T.vac, T.wo)),
  tube: Math.max(band(f, T.air, T.jab + 20), band(f, T.hawaBand, T.vac + 10)),
  port: Math.max(band(f, T.nok2, T.jab + 20), band(f, T.doob, T.vac + 10), band(f, T.dhak, T.lagta + 10), band(f, T.woBas, T.outro)),
  level: levelAt(f),
});

// ---- Shots -------------------------------------------------------------------------------
// Targets are nozzle parts (local → world), the camera sits at target + offset.
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sh = (from: number, target: Vec3, off: Vec3, drift?: Vec3, moveFrames?: number): Shot => ({
  from,
  pos: add(target, off),
  target,
  drift,
  moveFrames,
});
const at = (p: Vec3) => toWorld(p);
const WIDE: Vec3 = [-0.15, 2.5, 0];
// Hook: 3/4 view with the whole recognisable nozzle (handle, lever, guard, spout in the neck),
// slowly pushing in towards the tip as the fuel rises.
const HOOK: Shot = { from: 0, pos: [2.05, 4.44, 12.6], target: [-0.45, 2.5, 0], drift: [-0.43, -0.33, -2.1] };
const SHOTS: Shot[] = [
  HOOK,
  // "Andar koi sensor nahi. Na chip, na wire, na battery." — pull back: the whole nozzle
  sh(T.andar - 8, WIDE, [2.35, 0.6, 11.6], [-1.0, 0, -0.6], 24),
  // "Nozzle ko khol ke dekho" — 3/4 on the body as the shell opens
  sh(T.khol - 10, at([-1.0, 0.1, 0]), [1.1, 0.8, 3.9], [0.2, -0.1, -0.3], 24),
  // "Andar petrol ka raasta achanak patla" — cone + throat
  sh(T.andar2 - 6, at([-0.35, 0, 0]), [0.45, 0.38, 2.5], [0.2, -0.05, -0.25]),
  // "Patle raaste mein petrol tez bhaagta … pressure gir" — low, close on the throat
  sh(T.patle - 6, at([-0.1, 0, 0]), [0.65, 0.13, 1.75], [-0.2, 0.08, -0.2]),
  // "Ise kehte hain Venturi effect … vacuum" — throat + chamber above it
  sh(T.ise - 6, at([-0.15, 0.25, 0]), [0.85, 0.5, 2.7], [-0.15, 0.05, -0.2]),
  // "Par ye vacuum kuch kheenchta kyun nahi?" — pull back over the junction
  sh(T.par - 6, at(SP(0.3)), [1.2, 0.9, 4.6], [0.2, -0.2, -0.3]),
  // "Yahan se ek patli si air tube, nozzle ki nok tak" — travel down the spout
  sh(T.yahan2 - 6, at(SP(1.3)), [1.25, 0.65, 3.3], [0.35, -0.95, -0.4], 30),
  // "Nok pe ek chhota sa chhed hai" — close on the sensing port
  sh(T.nok2 - 6, PORT_W, [0.55, 0.43, 1.45], [-0.1, 0, -0.15]),
  // "Usse hawa aati rehti hai, aur vacuum bharta rehta hai" — follow the air up the spout
  sh(T.usse - 6, at(SP(1.9)), [1.1, 0.3, 3.4], [-0.4, 1.1, 0.2], 22),
  // "Jab tak chhed khula hai, petrol behta rehta hai" — wide side view
  sh(T.jab - 6, WIDE, [0.75, 0.4, 12], [0.8, 0, -0.5], 24),
  // "Ab asli khel dekho" — whip to the tip
  sh(T.ab - 8, at(SP(2.4)), [0.95, 0.7, 3.0], [-0.1, -0.1, -0.2], 22),
  // "Tank bharta hai … chhed doob jaata hai"
  sh(T.tank2 - 6, at(SP(2.5)), [0.8, 0.45, 2.5], [-0.2, -0.05, -0.4]),
  // "Hawa band" — tight on the drowned port
  sh(T.hawaBand - 6, PORT_W, [0.43, 0.27, 1.35], [-0.05, 0, -0.1]),
  // "Vacuum ek pal mein badh jaata hai" — up to the chamber
  sh(T.vac - 8, at([-0.15, 0.4, 0]), [0.65, 0.5, 2.3], [-0.1, 0.05, -0.2], 22),
  // "Wo rubber diaphragm ko kheench leta hai" — body side: diaphragm + stem + latch
  sh(T.wo - 6, at([-0.45, 0.1, 0]), [0.65, 0.48, 3.6], [-0.2, -0.05, -0.2]),
  // "latch chhoot jaata hai" — lower, on the latch + lever
  sh(T.latch - 6, at([-0.5, -0.3, 0]), [0.6, 0.0, 2.8], [-0.2, 0, -0.2]),
  // "aur spring valve band kar deta hai" — on the main valve
  sh(T.spring - 6, at([-1.1, 0, 0]), [0.55, 0.4, 2.7], [-0.15, 0, -0.2]),
  // "Wahi hai click." — wide hero
  sh(T.wahi - 6, WIDE, [2.35, 0.6, 11.6], [-0.6, 0, -0.8], 20),
  // "Isiliye kabhi kabhi adhe tank pe bhi click" — tank + neck, half full
  sh(T.isiliye - 8, [TANK.cx - 0.1, 0.75, 0], [1.4, 1.3, 4.6], [-0.3, -0.1, -0.4], 24),
  // "Jhaag uchhal kar chhed dhak deta hai" — close on the neck
  sh(T.jhaag - 6, at(SP(2.55)), [0.78, 0.45, 2.5], [-0.1, 0, -0.3]),
  // "Nozzle ko lagta hai, tank full."
  sh(T.lagta - 6, at(SP(1.0)), [1.7, 0.6, 6.2], [-0.3, 0, -0.3]),
  // "Matlab nozzle petrol nahi dekhta." — slow orbit, wide
  sh(T.matlab - 8, WIDE, [-2.15, 0.6, 11.6], [4.2, 0, 0], 22),
  // "Wo bas apni saans rukne ka intezaar karta hai." — the breathing port
  sh(T.woBas - 6, PORT_W, [0.62, 0.43, 1.75], [-0.1, 0, -0.1], 22),
  // Loop: back to the hook framing; the drift ends exactly on frame 0's pose.
  {
    from: T.outro - 6,
    pos: [HOOK.pos[0] - HOOK.drift![0] * 1.6, HOOK.pos[1] - HOOK.drift![1] * 1.6, HOOK.pos[2] - HOOK.drift![2] * 1.6],
    target: HOOK.target,
    drift: [HOOK.drift![0] * 1.6, HOOK.drift![1] * 1.6, HOOK.drift![2] * 1.6],
    moveFrames: 20,
  },
];
const poseAt = makeCameraTrack(SHOTS, DURATION);

// ---- World -------------------------------------------------------------------------------
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const s = stateAt(frame);
  return (
    <group>
      <EnableClipping />
      <Nozzle s={s} frame={frame} />
      <TankNeck level={s.level} foamTop={foamAt(frame)} frame={frame} />
    </group>
  );
};

// ---- Overlays ----------------------------------------------------------------------------
const pop = (frame: number, at: number) => interpolate(frame, [at - 2, at + 6], [1.35, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });

/** Big hook headline: on frame 0, and back on "bina" so the last frame matches the first. */
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const early = frame < T.andar;
  const late = frame >= T.bina - 6;
  if (!early && !late) return null;
  const o = early ? 1 - ramp(frame, T.andar - 10, T.andar) : ramp(frame, T.bina - 6, T.bina + 2);
  return (
    <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 100, lineHeight: 1.04, color: LOOK.ink, letterSpacing: "-0.01em", textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
        NOZZLE KHUD
        <br />
        <span style={{ color: LOOK.accent.primary }}>KAISE RUKA?</span>
      </div>
    </div>
  );
};

/** The hook's click: a quick flash + "CLICK → STOP" stamp the moment the latch trips. */
const HookClick: React.FC = () => {
  const frame = useCurrentFrame();
  const at0 = TRIPS[0].l[0];
  if (!win(frame, at0 - 2, T.andar - 2)) return null;
  const flash = 1 - ramp(frame, at0, at0 + 7);
  const o = 1 - ramp(frame, T.andar - 12, T.andar - 2);
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 75% 62%, rgba(255,120,60,${0.45 * flash}) 0%, rgba(255,120,60,0) 55%)` }} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
        <div style={{ transform: `scale(${pop(frame, at0)}) rotate(-4deg)`, background: "rgba(11,12,14,0.85)", border: `5px solid ${LOOK.accent.bad}`, color: LOOK.accent.bad, fontFamily: MONO, fontWeight: 800, fontSize: 70, padding: "6px 28px", letterSpacing: "0.05em" }}>
          CLICK → STOP
        </div>
      </div>
    </>
  );
};

/** "NO SENSOR" + the three crossed-out items as they are spoken. */
const NoSensor: React.FC = () => {
  const frame = useCurrentFrame();
  if (!win(frame, T.andar - 2, T.khol - 4)) return null;
  const o = 1 - ramp(frame, T.khol - 14, T.khol - 4);
  const items: [string, number][] = [
    ["CHIP", T.chip],
    ["WIRE", T.wire],
    ["BATTERY", T.battery],
  ];
  return (
    <div style={{ position: "absolute", top: 310, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ transform: `scale(${pop(frame, T.andar + 8)})`, background: "rgba(11,12,14,0.82)", border: `4px solid ${LOOK.accent.bad}`, color: LOOK.accent.bad, fontFamily: MONO, fontWeight: 800, fontSize: 84, padding: "8px 34px", letterSpacing: "0.04em" }}>
        NO SENSOR
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
        {items.map(([k, at]) => (
          <div key={k} style={{ opacity: ramp(frame, at - 2, at + 4), transform: `scale(${pop(frame, at)})`, background: "rgba(11,12,14,0.82)", padding: "8px 18px", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: LOOK.ink }}>
            <span style={{ color: LOOK.accent.bad }}>✗</span> <span style={{ textDecoration: "line-through", textDecorationColor: LOOK.accent.bad }}>{k}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Pressure readout on "pressure gir jaata hai": two gauges, before and in the throat. */
const PressureCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (!win(frame, T.tez - 4, T.ise)) return null;
  const o = 1 - ramp(frame, T.ise - 10, T.ise);
  const drop = ramp(frame, T.pressure - 2, T.pressure + 16);
  const bar = (label: string, w: number, c: string, sub: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
      <div style={{ width: 230, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: c }}>{label}</div>
      <div style={{ flex: 1, height: 26, background: "rgba(255,255,255,0.1)" }}>
        <div style={{ width: `${w}%`, height: "100%", background: c, boxShadow: `0 0 18px ${c}` }} />
      </div>
      <div style={{ width: 70, fontFamily: MONO, fontSize: 28, color: c }}>{sub}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 300, left: 110, right: 110, opacity: o * ramp(frame, T.tez - 4, T.tez + 4), background: "rgba(11,12,14,0.82)", padding: "22px 28px", border: "2px solid rgba(255,255,255,0.15)" }}>
      <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.2em", color: LOOK.ink, opacity: 0.7, marginBottom: 14 }}>PRESSURE</div>
      {bar("CHAUDA PIPE", 80, LOOK.ink, "")}
      {bar("PATLA PIPE", 80 - 62 * drop, LOOK.accent.secondary, drop > 0.5 ? "↓" : "")}
      <div style={{ marginTop: 6, fontFamily: MONO, fontWeight: 800, fontSize: 38, color: LOOK.accent.primary }}>TEZ FLOW → KAM PRESSURE</div>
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

const CHIPS: ChipSpec[] = [
  { from: T.patla, to: T.patle - 2, text: "PATLA RAASTA", color: LOOK.accent.primary },
  { from: T.venturi - 2, to: T.khinchaav - 2, text: "VENTURI EFFECT", color: LOOK.accent.primary, size: 74 },
  { from: F("vacuum") - 2, to: T.par - 2, text: "VACUUM", sub: "khinchaav", color: LOOK.accent.secondary, size: 84 },
  { from: F("kheenchta") - 2, to: T.yahan2 - 2, text: "KHEENCHTA KYUN NAHI?", color: LOOK.ink, size: 54 },
  { from: T.air - 2, to: T.nok2 - 2, text: "AIR TUBE", color: C.air, size: 74 },
  { from: F("chhed") - 2, to: T.usse - 2, text: "SENSING HOLE", color: C.air, size: 66 },
  { from: F("hawa") - 2, to: T.jab - 2, text: "HAWA IN → VACUUM BHARTA", color: C.air, size: 48 },
  { from: F("khula"), to: T.ab - 2, text: "CHHED KHULA = PETROL ON", color: LOOK.accent.good, size: 48 },
  { from: T.doob - 2, to: T.hawaBand - 2, text: "CHHED DOOBA", color: LOOK.accent.bad, size: 70 },
  { from: T.hawaBand, to: T.vac - 2, text: "HAWA BAND", color: LOOK.accent.bad, size: 80 },
  { from: T.vac, to: T.wo - 2, text: "VACUUM ↑↑", color: LOOK.accent.bad, size: 96 },
  { from: T.click - 2, to: T.isiliye - 4, text: "CLICK!", color: LOOK.accent.primary, size: 150 },
  { from: T.adhe - 2, to: T.jhaag - 2, text: "ADHA TANK… PHIR BHI CLICK?", color: LOOK.ink, size: 46 },
  { from: T.jhaag, to: T.lagta - 2, text: "JHAAG NE CHHED DHAKA", color: "#FFD9A8", size: 54 },
  { from: T.lagta + 6, to: T.matlab - 2, text: "TANK FULL? ✗", color: LOOK.accent.bad, size: 70 },
  { from: T.woBas, to: T.outro - 2, text: "SIRF HAWA KI SAANS", color: C.air, size: 58 },
];

const CALLOUTS: CalloutSpec[] = [
  { from: T.khol + 16, to: T.andar2 - 4, label: "Petrol in", point: toWorld([-1.9, 0, 0]), dx: -40, dy: -200 },
  { from: T.patla, to: T.patle - 4, label: "Venturi throat", point: toWorld([-0.08, 0, 0]), dx: -200, dy: 200 },
  { from: T.air + 6, to: T.nok2 - 4, label: "Air tube", point: toWorld(SP(1.4, 0.07)), dx: 200, dy: -160 },
  { from: F("chhed") + 2, to: T.usse - 4, label: "Chhed", point: PORT_W, dx: 170, dy: -200 },
  { from: T.tank2 + 6, to: T.doob - 4, label: "Tank neck", point: toWorld(SP(2.9, -0.2, 0.2)), dx: 170, dy: 120 },
  { from: T.diaphragm, to: T.latch - 4, label: "Rubber diaphragm", point: toWorld([-0.25, 0.47, 0]), dx: -220, dy: -200 },
  { from: T.latch + 2, to: T.spring - 4, label: "Latch", point: toWorld([-0.25, -0.36, 0]), dx: 170, dy: 170 },
  { from: T.spring + 2, to: T.wahi - 4, label: "Spring + valve", point: toWorld([-1.2, 0, 0]), dx: 140, dy: -230 },
  { from: T.jhaag + 6, to: T.lagta - 4, label: "Jhaag", point: [PORT_W[0] + 0.05, PORT_W[1] - 0.1, 0.15], dx: 170, dy: 160 },
];

const SECTIONS = [
  { from: 0, label: "Auto stop" },
  { from: T.khol, label: "Inside the nozzle" },
  { from: T.ise, label: "Venturi effect" },
  { from: T.yahan2, label: "Air tube" },
  { from: T.ab, label: "The click" },
  { from: T.isiliye, label: "Half-tank click" },
  { from: T.outro, label: "Auto stop" },
];

// Sparse SFX: whooshes on the big moves, a real latch click on each trip, one riser + impact.
const SFX: SfxCue[] = [
  { at: T.khol - 4, sound: "whoosh-motion", volume: 0.5 },
  { at: T.yahan2 + 4, sound: "whoosh-fast", volume: 0.45 },
  { at: T.ab - 2, sound: "whoosh-cinematic", volume: 0.6 },
  { at: T.vac + 2, sound: "whoosh-fast", volume: 0.45 },
  { at: T.isiliye + 2, sound: "whoosh-fast", volume: 0.45 },
  { at: T.outro + 4, sound: "swoosh-soft", volume: 0.45 },
  { at: TRIPS[0].l[0] + 2, sound: "click-latch", volume: 0.9 },
  { at: TRIPS[1].l[0] + 2, sound: "click-latch", volume: 0.9 },
  { at: TRIPS[2].l[0] + 2, sound: "click-latch", volume: 0.9 },
  { at: T.andar + 8, sound: "pop-hard", volume: 0.55 },
  { at: T.venturi - 2, sound: "pop-sharp", volume: 0.5 },
  { at: T.click - 40, sound: "riser-short", volume: 0.7 },
  { at: T.click - 2, sound: "impact-zoom" },
];

export const NozzleClickReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: LOOK.bg }}>
    <Audio src={staticFile("petrol-nozzle-click/voiceover.mp3")} />
    <SoundEffects cues={SFX} />
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: LOOK.fov, near: 0.05, far: 200 }}>
      <CameraRig poseAt={poseAt} fov={LOOK.fov} />
      <LookEnvironment look={LOOK} />
      <World />
      <LookEffects look={LOOK} />
    </ThreeCanvas>
    <Callouts items={CALLOUTS} poseAt={poseAt} spec={SPEC} variant={LOOK.callout} color={LOOK.ink} plate={LOOK.plate} />
    <Headline />
    <HookClick />
    <NoSensor />
    <PressureCard />
    {CHIPS.map((c, i) => (
      <Chip key={i} {...c} />
    ))}
    <SceneHeader variant="bar" sections={SECTIONS} duration={DURATION} ink={LOOK.ink} accent={LOOK.accent.primary} />
    <StylishCaptions src="petrol-nozzle-click/captions.json" keywords={KEYWORDS} variant={LOOK.caption} accent={LOOK.accent.primary} />
  </AbsoluteFill>
);
