/**
 * CRICKET TECH · EP 3 — Umpire's Call. Same tactical stadium look as EP 1 (DRS / Hawk-Eye)
 * and EP 2 (UltraEdge), built from the shared cricket kit.
 * Story: same ball → OUT or NOT OUT → Hawk-Eye only tracks to the pad → prediction has
 * ~2 mm error → wicket zone: >50 % in = OUT, miss = NOT OUT, <50 % = Umpire's Call →
 * on-field decision stands → same rule for impact → zone now reaches the top of the bails →
 * "machine ka, ya umpire ka?" (loops to the hook framing).
 * World: pitch along x, batter's stumps at x = +STUMPS_X, 1 unit = 1 m, ball drawn ~1.5x.
 */
import { ThreeCanvas } from "@remotion/three";
import { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CatmullRomCurve3, DoubleSide, Vector3 } from "three";
import words from "../../public/umpires-call/captions.json";
import { StylishCaptions } from "../kit/StylishCaptions";
import { phraseFrame } from "../kit/timing";
import { SfxCue, SoundEffects } from "../kit/SoundEffects";
import { CalloutSpec, Callouts } from "../kit/three/Callout";
import { CameraRig } from "../kit/three/CameraRig";
import { makeCameraTrack, Shot, Vec3 } from "../kit/three/cameraTrack";
import { LookEffects, LookEnvironment } from "../kit/three/looks";
import { SceneHeader } from "../kit/three/SceneHeader";
import {
  Ball,
  BALL_R,
  Batter,
  C,
  clamp,
  Floodlights,
  Ground,
  MONO,
  Pulse,
  ramp,
  Segment,
  STADIUM_LOOK,
  StadiumLights,
  Stands,
  Stumps,
  STUMPS_X,
  win,
} from "./cricket/stadium";

const W = words as Caption[];
const F = (p: string, n = 1) => phraseFrame(W, p, n);
export const DURATION = 1830 + 8; // VO 60.99 s; ≤ 0.3 s after the last word (hard cut, loop)

const LOOK = STADIUM_LOOK;
const SPEC = { fov: LOOK.fov, width: 1080, height: 1920 };
const KEYWORDS = ["Umpire's Call", "Hawk-Eye", "prediction", "millimeter", "zone", "OUT", "NOT OUT", "bails"];

// ---- Ball path: release → bounce → pad, prediction clips the OUTER edge of the stumps ----
const REL: Vec3 = [-9.0, 2.25, -0.3];
const BOUNCE: Vec3 = [3.6, 0.072, 0.02];
const ZONE_HALF = 0.117; // outside edges of the outer stumps
const HIT: Vec3 = [STUMPS_X, 0.58, ZONE_HALF + 0.06]; // centre outside the zone → < 50 % of the ball inside
const preBounce = (s: number): Vec3 => [
  REL[0] + (BOUNCE[0] - REL[0]) * s,
  REL[1] + (BOUNCE[1] - REL[1]) * (0.55 * s + 0.45 * s * s),
  REL[2] + (BOUNCE[2] - REL[2]) * s * s,
];
const postBounce = (s: number): Vec3 => [
  BOUNCE[0] + (HIT[0] - BOUNCE[0]) * s,
  BOUNCE[1] + (HIT[1] - BOUNCE[1]) * (1 - (1 - s) * (1 - s)),
  BOUNCE[2] + (HIT[2] - BOUNCE[2]) * s,
];
const PAD_S = (9.15 - BOUNCE[0]) / (HIT[0] - BOUNCE[0]);
const PAD = postBounce(PAD_S);
const predAt = (g: number, dz = 0): Vec3 => {
  const p = postBounce(PAD_S + (1 - PAD_S) * g);
  return [p[0], p[1], p[2] + dz * g];
};
const TRACK_PTS: Vector3[] = [
  ...Array.from({ length: 24 }, (_, i) => new Vector3(...preBounce(i / 23))),
  ...Array.from({ length: 12 }, (_, i) => new Vector3(...postBounce(((i + 1) / 12) * PAD_S))),
];
const TRACK_CURVE = new CatmullRomCurve3(TRACK_PTS);
const trackAt = (t: number): Vec3 => {
  const v = TRACK_CURVE.getPoint(Math.min(1, Math.max(0, t)));
  return [v.x, v.y, v.z];
};

const T = {
  faisla: F("Faisla ball"),
  uc: F("Yahin aata"),
  pad: F("sirf pad"),
  pred: F("Uske baad"),
  err: F("Aur har"),
  zone: F("Ab stumps"),
  inside: F("aadha se"),
  miss: F("bilkul miss"),
  twist: F("Lekin asli"),
  edge: F("chhoo rahi"),
  palat: F("Wahan do"),
  machine: F("Isliye machine"),
  outOut: F("Umpire ne OUT"),
  notNot: F("NOT OUT diya"),
  impact: F("Yahi rule"),
  change: F("Aur ek badlaav"),
  bails: F("Pehle zone"),
  outro: F("Toh do millimeter"),
};

// ---- Shots (one per beat; camera arrives ~8 frames before the line) ----------------------
const FACE_ON = { pos: [7.7, 0.58, 0.05] as Vec3, target: [STUMPS_X, 0.42, 0.05] as Vec3 };
const SHOTS: Shot[] = [
  // 0 Hook: close on pad → stumps, prediction clipping the outer stump.
  { from: 0, pos: [7.2, 0.95, 2.3], target: [9.75, 0.42, 0.12], drift: [0.25, 0.05, -0.2] },
  // 1 "Faisla ball ne nahi, umpire ki ungli ne" — low from the bowler's end down the pitch.
  { from: T.faisla - 8, pos: [-13.5, 1.7, 1.4], target: [2, 0.9, 0], drift: [1.2, 0, -0.2] },
  // 2 "Yahin aata hai Umpire's Call" — crane up over the stadium.
  { from: T.uc - 6, pos: [-52, 48, 4], target: [-2, 0, 0], drift: [3, 0, 2], moveFrames: 36 },
  // 3 "Hawk-Eye ball ko sirf pad tak" — broadcast view from behind the bowler.
  { from: T.pad - 10, pos: [-17.5, 5.6, 0.4], target: [3, -0.6, 0], drift: [1, -0.1, 0], moveFrames: 32 },
  // 4 "Uske baad ka raasta — prediction" — low side-on, pad → stumps.
  { from: T.pred - 8, pos: [8.0, 0.9, 2.6], target: [9.6, 0.4, 0.08], drift: [0.2, 0, -0.25] },
  // 5 "har prediction mein thodi galti" — closer, the error fan near the stumps.
  { from: T.err - 8, pos: [8.1, 1.9, 1.3], target: [STUMPS_X - 0.3, 0.45, 0.12], drift: [0.15, -0.05, -0.15] },
  // 6 "Ab stumps ke around ek zone" — face-on to the stumps from the bowler's side.
  { from: T.zone - 8, pos: FACE_ON.pos, target: FACE_ON.target, drift: [0.15, 0, 0] },
  // 7 "Lekin asli twist" — push in on the outer edge.
  { from: T.twist - 6, pos: [8.35, 0.58, 0.1], target: [STUMPS_X, 0.48, 0.1], drift: [0.08, 0, 0] },
  // 8 "Isliye machine wahan faisla nahi karti" — pull back face-on.
  { from: T.machine - 8, pos: [7.6, 0.62, 0.05], target: [STUMPS_X, 0.44, 0.05], drift: [0.1, 0, 0] },
  // 9 "Umpire ne OUT diya tha…" — classic Hawk-Eye view behind the bowler.
  { from: T.outOut - 8, pos: [-19, 8.5, 0], target: [4, -3, 0], drift: [0.6, -0.2, 0] },
  // 10 "Yahi rule pad pe impact" — top-down over the pad and the in-line corridor.
  { from: T.impact - 8, pos: [7.4, 4.6, 0.02], target: [9.15, 0, 0], drift: [0.2, -0.2, 0] },
  // 11 "Pehle zone bails ke neeche — ab top tak" — close face-on at bail height.
  { from: T.change - 8, pos: [8.7, 0.78, 0.0], target: [STUMPS_X, 0.66, 0.0], drift: [0.1, 0, 0] },
  // 12 Closing question — back to the hook framing (loop).
  { from: T.outro - 8, pos: [7.2, 0.95, 2.3], target: [9.75, 0.42, 0.12], drift: [0.25, 0.05, -0.2] },
];
const poseAt = makeCameraTrack(SHOTS, DURATION);

// ---- Pieces ------------------------------------------------------------------------------
const PathTube: React.FC<{ upTo: number }> = ({ upTo }) => {
  const q = Math.max(0.02, Math.round(upTo * 200) / 200);
  const n = Math.max(2, Math.round(60 * q));
  const curve = new CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => TRACK_CURVE.getPoint((i / n) * q)));
  return (
    <mesh>
      <tubeGeometry key={q} args={[curve, Math.max(4, Math.round(90 * q)), 0.035, 8, false]} />
      <meshStandardMaterial color={C.path} emissive={C.path} emissiveIntensity={0.8} />
    </mesh>
  );
};
const PredictedPath: React.FC<{ upTo: number; dz?: number; opacity?: number; color?: string }> = ({ upTo, dz = 0, opacity = 1, color = C.path }) => (
  <group>
    {Array.from({ length: 7 }, (_, i) => {
      const g0 = i / 7;
      const g1 = Math.min((i + 0.55) / 7, upTo);
      if (g1 <= g0 + 0.005) return null;
      return <Segment key={i} a={predAt(g0, dz)} b={predAt(g1, dz)} r={0.03} color={color} glow={1} opacity={opacity} />;
    })}
  </group>
);

/** Glowing outline of the wicket zone (face-on); `top` animates bottom-of-bails → top. */
const WicketZone: React.FC<{ opacity: number; top: number; fill?: number }> = ({ opacity, top, fill = 0 }) => {
  const x = STUMPS_X - 0.07;
  const r = 0.007;
  return (
    <group>
      <Segment a={[x, 0, -ZONE_HALF]} b={[x, top, -ZONE_HALF]} r={r} color={C.lime} glow={1.3} opacity={opacity} />
      <Segment a={[x, 0, ZONE_HALF]} b={[x, top, ZONE_HALF]} r={r} color={C.lime} glow={1.3} opacity={opacity} />
      <Segment a={[x, top, -ZONE_HALF]} b={[x, top, ZONE_HALF]} r={r} color={C.lime} glow={1.3} opacity={opacity} />
      {fill > 0.01 && (
        <mesh position={[x + 0.002, top / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[ZONE_HALF * 2, top]} />
          <meshBasicMaterial color={C.lime} transparent opacity={0.12 * fill} side={DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/** A test ball shown face-on in front of the stumps (x just before the zone plane). */
const TestBall: React.FC<{ z: number; y: number; t: number; color: string; scale?: number }> = ({ z, y, t, color, scale = 0.62 }) => {
  if (t <= 0.01) return null;
  const x = STUMPS_X - 0.075 - 1.4 * (1 - t); // lands on the zone plane so the overlap reads truthfully
  return <Ball p={[x, y, z]} color={color} opacity={0.95} scale={scale} />;
};

// ---- World -------------------------------------------------------------------------------
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const inHook = frame < T.uc;
  const inOutro = frame >= T.outro;

  // batter: present for the story beats, gone for the analysis views
  const batterOpacity = frame < T.zone ? 1 - ramp(frame, T.err - 4, T.err + 10) : inOutro ? ramp(frame, T.outro - 4, T.outro + 8) : frame >= T.impact && frame < T.change ? 1 : 0;

  // tracked tube + ball
  const hookT = interpolate(frame, [0, 10], [0.965, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const trackT = interpolate(frame, [T.pad - 4, T.pad + 40], [0.02, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const inTrack = win(frame, T.pad - 4, T.zone);
  const showTube = inHook || inTrack || inOutro;
  const tubeT = inHook || inOutro ? hookT : trackT;
  const ballPos: Vec3 = inHook || inOutro ? trackAt(hookT) : trackAt(trackT);

  // predicted path
  const predUpTo = inHook || inOutro ? ramp(frame, inOutro ? T.outro : 12, (inOutro ? T.outro : 12) + 30) : win(frame, T.pred, T.zone) ? ramp(frame, T.pred + 4, T.pred + 34) : 0;
  // error fan (± a few ghost paths, exaggerated for visibility)
  const fan = win(frame, T.err, T.zone) ? ramp(frame, F("do millimeter") - 10, F("do millimeter") + 12) * (1 - ramp(frame, T.zone - 10, T.zone)) : 0;

  // wicket zone + test balls
  const zoneOn = win(frame, T.zone, T.outOut) || win(frame, T.change, T.outro);
  const zoneO = zoneOn ? Math.min(ramp(frame, T.zone, T.zone + 14), 1) : 0;
  const zoneFill = win(frame, T.zone, T.outOut) ? ramp(frame, F("zone socho"), F("zone socho") + 12) : 0;
  const bailsTop = 0.735;
  const bailsBottom = 0.71;
  const top = win(frame, T.change, T.outro) ? interpolate(frame, [F("ab bails") - 4, F("ab bails") + 16], [bailsBottom, bailsTop], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : bailsTop;
  const inBallT = win(frame, T.inside, T.miss + 4) ? ramp(frame, T.inside, T.inside + 14) : 0;
  const missT = win(frame, T.miss, T.twist) ? ramp(frame, T.miss, T.miss + 14) : 0;
  // the straddling ball: < 50 % inside; jitters ±(2 mm, exaggerated) across the edge on "palat"
  const edgeT = win(frame, T.edge, T.outOut) ? ramp(frame, T.edge, T.edge + 14) : 0;
  const jitter = win(frame, T.palat, T.machine) ? Math.sin((frame - T.palat) / 3.2) * 0.06 : 0;
  const edgeZ = ZONE_HALF + 0.035 + jitter * 0.6; // ball radius ≈0.068 at 0.62 scale → ~25% inside the zone
  const ucGlow = win(frame, T.machine, T.outOut) ? 1 : 0;
  // bails clip ball for the change beat
  const bailBallT = win(frame, T.bails, T.outro) ? ramp(frame, T.bails + 6, T.bails + 20) : 0;

  // impact corridor (line of the stumps projected down the pitch)
  const corridor = win(frame, T.impact, T.change) ? ramp(frame, T.impact, T.impact + 14) * (1 - ramp(frame, T.change - 8, T.change)) : 0;

  return (
    <group>
      <StadiumLights />
      <Ground />
      <Stands />
      <Floodlights />
      <Stumps x={-STUMPS_X} />
      <Stumps x={STUMPS_X} />
      {batterOpacity > 0.01 && <Batter x={PAD[0] + BALL_R + 0.085} opacity={batterOpacity} />}

      {showTube && <PathTube upTo={tubeT} />}
      {(inHook || inTrack || inOutro) && <Ball p={ballPos} />}
      {predUpTo > 0 && <PredictedPath upTo={predUpTo} />}
      {predUpTo > 0.95 && <Ball p={HIT} color={C.path} opacity={0.85} />}
      <Pulse p={HIT} at={42} color={C.path} size={0.1} />
      <Pulse p={PAD} at={T.pad + 40} color={C.hud} size={0.12} />

      {fan > 0.01 &&
        [-0.24, -0.12, 0.12, 0.24].map((dz) => <PredictedPath key={dz} upTo={1} dz={dz} opacity={0.6 * fan} color={C.hud} />)}
      {fan > 0.01 && <PredictedPath upTo={1} />}

      {zoneO > 0.01 && <WicketZone opacity={zoneO} top={top} fill={zoneFill} />}
      <TestBall z={0.0} y={0.45} t={inBallT} color={C.path} />
      <TestBall z={ZONE_HALF + 0.2} y={0.42} t={missT} color={C.lime} />
      <TestBall z={edgeZ} y={0.5} t={edgeT} color={ucGlow ? C.hud : C.ball} />
      <Pulse p={[STUMPS_X - 0.12, 0.5, ZONE_HALF + 0.05]} at={T.machine} color={C.hud} size={0.14} />
      <TestBall z={0.0} y={0.735 + 0.03} t={bailBallT} color={C.hud} scale={0.5} />

      {corridor > 0.01 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
          <planeGeometry args={[20.12, ZONE_HALF * 2]} />
          <meshBasicMaterial color={C.lime} transparent opacity={0.4 * corridor} depthWrite={false} />
        </mesh>
      )}
      {corridor > 0.01 && <Ball p={[PAD[0], 0.25, ZONE_HALF + 0.05]} color={C.hud} opacity={corridor} />}
    </group>
  );
};

// ---- Overlays ----------------------------------------------------------------------------
const Stamp: React.FC = () => {
  const frame = useCurrentFrame();
  const outAt = F("OUT");
  const notAt = F("NOT OUT");
  if (frame < outAt - 2 || frame >= T.faisla + 30) return null;
  const isNot = frame >= notAt - 2;
  const at = isNot ? notAt - 2 : outAt - 2;
  const p = interpolate(frame, [at, at + 6], [1.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const o = 1 - ramp(frame, T.faisla + 18, T.faisla + 30);
  const col = isNot ? LOOK.accent.secondary : LOOK.accent.bad;
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          transform: `scale(${p}) rotate(-6deg)`,
          border: `8px solid ${col}`,
          color: col,
          fontFamily: MONO,
          fontWeight: 800,
          fontSize: 120,
          letterSpacing: "0.08em",
          padding: "8px 40px",
          background: "rgba(20,21,24,0.72)",
        }}
      >
        {isNot ? "NOT OUT" : "OUT"}
      </div>
    </div>
  );
};

/** "Faisla … umpire ki ungli" — the same ball, two on-field calls. */
const OnFieldCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (!win(frame, F("ungli") - 6, T.uc)) return null;
  const t = ramp(frame, F("ungli") - 6, F("ungli") + 6);
  const o = 1 - ramp(frame, T.uc - 8, T.uc);
  const cell = (k: string, v: string, col: string) => (
    <div style={{ flex: 1, textAlign: "center", padding: "18px 10px", background: "rgba(20,21,24,0.88)", margin: "0 8px" }}>
      <div style={{ fontFamily: MONO, fontSize: 24, color: LOOK.ink, letterSpacing: "0.12em" }}>{k}</div>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 50, color: col, marginTop: 6 }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 320, left: 90, right: 90, display: "flex", opacity: t * o, transform: `translateY(${(1 - t) * -30}px)` }}>
      {cell("ON-FIELD ☝", "OUT", LOOK.accent.bad)}
      {cell("ON-FIELD ✋", "NOT OUT", LOOK.accent.secondary)}
    </div>
  );
};

/** Title card on "Umpire's Call". */
const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const at = F("Umpire's Call");
  if (!win(frame, at - 4, T.pad - 4)) return null;
  const t = ramp(frame, at - 4, at + 8);
  const o = 1 - ramp(frame, T.pad - 14, T.pad - 4);
  return (
    <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: t * o }}>
      <div style={{ background: LOOK.accent.primary, color: "#141518", fontFamily: MONO, fontWeight: 800, fontSize: 84, padding: "16px 40px", transform: `scale(${0.85 + 0.15 * t})` }}>
        UMPIRE&apos;S CALL
      </div>
    </div>
  );
};

/** On-field → final decision rows (the rule). */
const DecisionPanel: React.FC = () => {
  const frame = useCurrentFrame();
  if (!win(frame, T.outOut - 4, T.impact)) return null;
  const rows: [string, string, string, number][] = [
    ["ON-FIELD: OUT", "→ OUT", LOOK.accent.bad, T.outOut],
    ["ON-FIELD: NOT OUT", "→ NOT OUT", LOOK.accent.secondary, T.notNot],
  ];
  const fade = 1 - ramp(frame, T.impact - 10, T.impact);
  return (
    <div style={{ position: "absolute", top: 320, left: 110, right: 110, opacity: fade }}>
      <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.2em", color: LOOK.accent.primary, marginBottom: 12 }}>UMPIRE&apos;S CALL</div>
      {rows.map(([k, v, col, at]) => {
        const t = ramp(frame, at - 2, at + 8);
        return (
          <div key={k} style={{ display: "flex", marginBottom: 14, opacity: t, transform: `translateX(${(1 - t) * -40}px)`, fontFamily: MONO, fontWeight: 700, fontSize: 38 }}>
            <div style={{ flex: 1, padding: "14px 22px", background: "rgba(20,21,24,0.88)", color: LOOK.ink }}>{k}</div>
            <div style={{ width: 280, padding: "14px 22px", background: col, color: "#141518", textAlign: "center" }}>{v}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Big verdict chips for the zone beats (readable at a glance, one visual change per line). */
const VerdictChip: React.FC = () => {
  const frame = useCurrentFrame();
  const items: [number, number, string, string][] = [
    [F("Seedha OUT"), T.miss, "OUT", LOOK.accent.bad],
    [F("Seedha NOT"), T.twist, "NOT OUT", LOOK.accent.secondary],
    [F("aadhe se kam"), T.machine, "< 50% IN ?", LOOK.accent.primary],
    [F("field umpire"), T.outOut, "UMPIRE'S CALL", LOOK.accent.primary],
  ];
  const cur = items.find(([a, b]) => frame >= a - 2 && frame < b);
  if (!cur) return null;
  const [a, b, label, col] = cur;
  const t = interpolate(frame, [a - 2, a + 5], [1.4, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const o = 1 - ramp(frame, b - 8, b);
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `scale(${t})`, border: `6px solid ${col}`, color: col, background: "rgba(20,21,24,0.78)", fontFamily: MONO, fontWeight: 800, fontSize: 84, letterSpacing: "0.06em", padding: "8px 34px" }}>{label}</div>
    </div>
  );
};

/** Closing question: MACHINE vs UMPIRE. */
const ChoiceCard: React.FC = () => {
  const frame = useCurrentFrame();
  const a = F("machine ka");
  const b = F("umpire ka", 2); // 1st is "field umpire ka faisla"
  if (frame < a - 4) return null;
  const ta = ramp(frame, a - 4, a + 6);
  const tb = ramp(frame, b - 4, b + 6);
  const box = (label: string, col: string, t: number) => (
    <div style={{ opacity: t, transform: `scale(${0.8 + 0.2 * t})`, background: "rgba(20,21,24,0.9)", border: `4px solid ${col}`, color: col, fontFamily: MONO, fontWeight: 800, fontSize: 56, padding: "14px 30px" }}>{label}</div>
  );
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 36, alignItems: "center" }}>
      {box("MACHINE", LOOK.accent.primary, ta)}
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: LOOK.ink, opacity: tb }}>vs</div>
      {box("UMPIRE", LOOK.accent.secondary, tb)}
    </div>
  );
};

const CALLOUTS: CalloutSpec[] = [
  { from: F("sirf pad") + 30, to: T.pred - 4, label: "Tracked", point: PAD, dx: 0, dy: 0, box: [100, 90] },
  { from: F("prediction") , to: T.err - 4, label: "Prediction", point: predAt(0.7), dx: 0, dy: 0, box: [120, 100], color: C.path },
  { from: F("do millimeter") , to: T.zone - 6, label: "± ~2 mm", point: predAt(0.95), dx: 0, dy: 0, box: [120, 110], color: C.hud },
  { from: F("zone socho"), to: T.inside - 4, label: "Wicket zone", point: [STUMPS_X, 0.36, 0], dx: 0, dy: 0, box: [150, 260] },
  { from: F("Seedha OUT") - 2, to: T.miss - 2, label: "OUT", point: [STUMPS_X - 0.12, 0.45, 0], dx: 0, dy: 0, box: [90, 90], color: C.path },
  { from: F("Seedha NOT") - 2, to: T.twist - 2, label: "NOT OUT", point: [STUMPS_X - 0.12, 0.42, ZONE_HALF + 0.3], dx: 0, dy: 0, box: [90, 90], color: C.lime },
  { from: F("aadhe se kam"), to: T.machine - 4, label: "< 50% in", point: [STUMPS_X - 0.12, 0.5, ZONE_HALF + 0.05], dx: 0, dy: 0, box: [100, 100], color: C.hud },
  { from: F("field umpire"), to: T.outOut - 4, label: "Umpire's call", point: [STUMPS_X - 0.12, 0.5, ZONE_HALF + 0.05], dx: 0, dy: 0, box: [140, 140], color: C.hud },
  { from: F("impact"), to: T.change - 6, label: "Impact: < 50% in line", point: [PAD[0], 0.25, ZONE_HALF + 0.05], dx: 0, dy: 0, box: [110, 110], color: C.hud },
  { from: F("neeche"), to: F("ab bails") - 2, label: "Bottom of bails", point: [STUMPS_X, 0.71, 0], dx: 0, dy: 0, box: [140, 60] },
  { from: F("top tak"), to: T.outro - 4, label: "Top of bails", point: [STUMPS_X, 0.735, 0], dx: 0, dy: 0, box: [140, 60], color: C.lime },
];

const SECTIONS = [
  { from: 0, label: "DRS review" },
  { from: T.uc, label: "Umpire's call" },
  { from: T.pad, label: "Ball tracking" },
  { from: T.err, label: "Error margin" },
  { from: T.zone, label: "Wicket zone" },
  { from: T.twist, label: "The 50% rule" },
  { from: T.outOut, label: "Decision" },
  { from: T.impact, label: "Impact" },
  { from: T.change, label: "2021 change" },
  { from: T.outro, label: "DRS review" },
];

// Sparse SFX (user rule): whooshes only on the big camera moves, pops on 3 reveals, one riser + impact.
const SFX: SfxCue[] = [
  { at: F("OUT") - 2, sound: "pop-hard", volume: 0.5 },
  { at: F("NOT OUT") - 2, sound: "pop-hard", volume: 0.5 },
  { at: T.uc - 8, sound: "whoosh-cinematic", volume: 0.6 },
  { at: T.zone - 8, sound: "swoosh-soft", volume: 0.5 },
  { at: F("Seedha OUT"), sound: "pop-light", volume: 0.6 },
  { at: F("Seedha NOT"), sound: "pop-light", volume: 0.6 },
  { at: T.machine - 40, sound: "riser-short", volume: 0.7 },
  { at: F("field umpire"), sound: "impact-zoom" },
  { at: T.impact - 8, sound: "swoosh-soft", volume: 0.5 },
];

export const UmpiresCallReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: LOOK.bg }}>
    <Audio src={staticFile("umpires-call/voiceover.mp3")} />
    <SoundEffects cues={SFX} />
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: LOOK.fov, near: 0.25, far: 200 }}>
      <CameraRig poseAt={poseAt} fov={LOOK.fov} />
      <LookEnvironment look={LOOK} floor={false} />
      <World />
      <LookEffects look={LOOK} />
    </ThreeCanvas>
    <Callouts items={CALLOUTS} poseAt={poseAt} spec={SPEC} variant={LOOK.callout} color={LOOK.accent.primary} plate={LOOK.plate} />
    <Stamp />
    <OnFieldCard />
    <TitleCard />
    <DecisionPanel />
    <VerdictChip />
    <ChoiceCard />
    <SceneHeader variant="tag" series="Cricket Tech · EP 3" sections={SECTIONS} duration={DURATION} ink={LOOK.ink} accent={LOOK.accent.primary} />
    <StylishCaptions src="umpires-call/captions.json" keywords={KEYWORDS} variant={LOOK.caption} accent={LOOK.accent.primary} />
  </AbsoluteFill>
);
