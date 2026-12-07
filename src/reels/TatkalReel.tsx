/**
 * IRCTC Tatkal — 3D clay reel (hinglish-3d-reel skill). Style: Your Story + loop ending.
 *
 * World, along the x axis in story order (everything code-built, no models):
 *   hook phone + station LED clock (x=-12) → Tatkal coach with 6 quota windows (x=-6.5) →
 *   login crowd swarming the IRCTC server (x≈-3..0) → server with a TATKAL SEATS board and a
 *   request queue conveyor running +x → Aadhaar/OTP gate (x=3.6) → your desk (x=6.8, front)
 *   and the bot desk (x=10, back). Requests fly from the desks onto the conveyor into the server;
 *   the seat board shows who got which seat. Ends back on the hook framing (loop).
 */
import { ThreeCanvas } from "@remotion/three";
import { Caption } from "@remotion/captions";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import words from "../../public/tatkal/captions.json";
import { StylishCaptions } from "../kit/StylishCaptions";
import { phraseFrame } from "../kit/timing";
import { cutCues, popCues, SfxCue, SoundEffects } from "../kit/SoundEffects";
import { Callouts, CalloutSpec } from "../kit/three/Callout";
import { CameraRig } from "../kit/three/CameraRig";
import { makeCameraTrack, Shot, Vec3 } from "../kit/three/cameraTrack";
import { seeded, useCanvasTexture } from "../kit/three/canvasTexture";
import { LookEffects, LookEnvironment, LOOKS } from "../kit/three/looks";
import { SceneHeader } from "../kit/three/SceneHeader";

const W = words as Caption[];
const F = (p: string, n = 1) => phraseFrame(W, p, n);
export const DURATION = 1811; // public/tatkal/voiceover.mp3 = 60.35 s @30fps (1.2x)
const LOOK = LOOKS.clay;
const KEYWORDS = ["Tatkal", "IRCTC", "queue", "bots", "captcha", "Aadhaar", "OTP", "Master List"];
const SPEC = { fov: LOOK.fov, width: 1080, height: 1920 };

const [SLATE, SLATE_2] = LOOK.base;
const ORANGE = LOOK.accent.primary;
const BLUE = LOOK.accent.secondary;
const GREEN = LOOK.accent.good;
const RED = LOOK.accent.bad;
const PAPER = "#FBF9F4";
const CREAM = "#E6E0D5";
const LED = "#FF3B2F";
const COACH_BLUE = "#2F5D9E";
const SANS = "Inter, 'Segoe UI', system-ui, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const ease = Easing.inOut(Easing.cubic);
const eramp = (f: number, a: number, b: number) => ease(ramp(f, a, b));

// ---- Timeline (anchored to the voiceover) -------------------------------------------
const T = {
  baje: F("baje"),
  click: F("click"),
  waiting: F("waiting"),
  machines: F("machines"),
  tatkal: F("Tatkal"),
  sirf: F("sirf"),
  lakhon: F("lakhon"),
  login: F("login"),
  queue: F("queue"),
  pehle: F("Jo pehle"),
  asli: F("Lekin"),
  naam: F("naam"),
  age: F("age"),
  berth: F("berth"),
  captcha: F("captcha"),
  minute: F("Ek minute"),
  agents: F("agents"),
  bots: F("bots"),
  illegal: F("illegal"),
  autoLogin: F("login", 2),
  autoForm: F("form khud"),
  autoCaptcha: F("captcha khud"),
  second: F("ek second"),
  jabTak: F("Jab tak"),
  bhara: F("bhara"),
  gone: F("seats ja"),
  fix: F("Toh IRCTC"),
  aadhaar: F("Aadhaar"),
  otp: F("OTP"),
  tees: F("Pehle tees"),
  noBook: F("book hi"),
  karodon: F("karodon"),
  fake: F("fake"),
  block: F("block"),
  ask: F("Tumhara last"),
  comment: F("Comment"),
  baari: F("Ab tumhari"),
  master: F("Master List"),
  upi: F("UPI"),
  kyunki: F("Kyunki"),
  race: F("race", 2),
  taiyaari: F("taiyaari"),
  warna: F("Warna"),
};

// ---- World layout -------------------------------------------------------------------
const HOOK_X = -12;
const COACH_X = -6.5;
const SERVER_X = 0;
const DOOR_X = 0.85;
const ENTRY_X = 5.2;
const GATE_X = 3.6;
const HUMAN: Vec3 = [6.8, 0, 2.3];
const BOT: Vec3 = [10.2, 0, -0.4];
const BIN: Vec3 = [12.4, 0, 2.8];
const BARRIER_X = 8.4;
const TOKEN_Y = 0.38;
const BOARD: Vec3 = [SERVER_X, 3.55, 0.25];

// ---- Requests (tokens) --------------------------------------------------------------
type Kind = "crowd" | "you" | "bot";
type Tok = { start: number; kind: Kind; from: Vec3; hop: number; run: number; label: string; blocked?: boolean };
const HUMAN_OUT: Vec3 = [HUMAN[0] - 0.2, 1.05, HUMAN[2] - 0.2];
const BOT_OUT: Vec3 = [BOT[0] - 0.3, 1.05, BOT[2] + 0.2];

const BOT_TOKENS: Tok[] = [0, 1, 2, 3, 4].map((k) => ({
  start: T.second + k * 3,
  kind: "bot",
  from: BOT_OUT,
  hop: 8,
  run: 12,
  label: "BOT",
}));
const YOU_WL: Tok = { start: T.bhara - 2, kind: "you", from: HUMAN_OUT, hop: 10, run: 14, label: "YOU" };
const YOU_CNF: Tok = { start: T.taiyaari - 34, kind: "you", from: HUMAN_OUT, hop: 14, run: 20, label: "YOU" };
const BLOCKED: Tok[] = [0, 1, 2].map((k) => ({
  start: T.noBook - 14 + k * 5,
  kind: "bot",
  from: BOT_OUT,
  hop: 14,
  run: 0,
  label: "BOT",
  blocked: true,
}));
const FLYING: Tok[] = [...BOT_TOKENS, YOU_WL, ...BLOCKED, YOU_CNF];
const arriveAt = (t: Tok) => t.start + t.hop + t.run;

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const arc = (a: Vec3, b: Vec3, t: number, lift: number): Vec3 => {
  const p = lerp3(a, b, t);
  return [p[0], p[1] + Math.sin(t * Math.PI) * lift, p[2]];
};
/** Where a flying request is at frame f (null = not in the world). */
const tokPos = (t: Tok, f: number): Vec3 | null => {
  if (f < t.start) return null;
  const entry: Vec3 = [ENTRY_X, TOKEN_Y, 0];
  if (t.blocked) {
    // flies at the barrier, bounces off and drops
    const hit: Vec3 = [BARRIER_X + 0.3, 0.9, BOT_OUT[2] + 0.4];
    if (f < t.start + t.hop) return arc(t.from, hit, ease((f - t.start) / t.hop), 0.8);
    const k = (f - t.start - t.hop) / 16;
    if (k > 1) return null;
    return [hit[0] + k * 0.6, hit[1] - k * k * 0.85, hit[2]];
  }
  if (f < t.start + t.hop) return arc(t.from, entry, ease((f - t.start) / t.hop), 1.0);
  const end = arriveAt(t);
  if (f <= end) return lerp3(entry, [DOOR_X, TOKEN_Y, 0], ramp(f, t.start + t.hop, end));
  return null;
};

// ---- Seats ----------------------------------------------------------------------------
type Seat = "free" | "crowd" | "bot" | "you";
const NEW_DAY = T.baari;
const seatAt = (i: number, f: number): Seat => {
  if (f >= NEW_DAY) {
    if (i === 2 && f >= T.taiyaari) return "you";
    return "free";
  }
  if (i === 0) return f >= T.pehle + 10 ? "crowd" : "free";
  return f >= arriveAt(BOT_TOKENS[i - 1]) ? "bot" : "free";
};
const SEAT_COL: Record<Seat, string> = { free: PAPER, crowd: BLUE, bot: RED, you: GREEN };
const wlShown = (f: number) => f >= arriveAt(YOU_WL) && f < NEW_DAY;

// ---- Camera ------------------------------------------------------------------------
/** Shot that pushes in toward its target by `k` of the distance while it holds. */
const shot = (from: number, pos: Vec3, target: Vec3, k = 0.08, moveFrames?: number): Shot => ({
  from,
  pos,
  target,
  drift: [(target[0] - pos[0]) * k, (target[1] - pos[1]) * k, (target[2] - pos[2]) * k],
  moveFrames,
});
// Poses solved with out/rag-3d/fit.mjs against out/tatkal/fit-in.json (safe zone 140–940 × 310–1170).
const HOOK_POSE = { pos: [-11.12, 1.82, 11.98] as Vec3, target: [-11.99, 1.45, 0.02] as Vec3 };
const SHOTS: Shot[] = [
  // 1 Hook: phone + station clock, pushing in.
  shot(0, HOOK_POSE.pos, HOOK_POSE.target, 0.1),
  // 2 "Tum late nahi the": lower, a bot zips past.
  shot(F("Tum late") - 10, [-8.55, 1.3, 13.04], [-12.26, 1.3, 0.02], 0.06, 20),
  // 3 The coach: only a few Tatkal seats.
  shot(T.tatkal - 12, [-2.7, 3.54, 11.63], [-6.53, 0.11, 0.28], 0.08, 30),
  // 4 Login rush: crowd swarms the server.
  shot(F("Aur dus") - 10, [-11.64, 10.37, 13], [-2.73, -0.43, 0.14], 0.1, 30),
  // 5 The queue into the server; first one gets the seat.
  shot(F("Server") - 10, [10.28, 3.45, 11.66], [1.7, 0.68, 0.04], 0.08),
  // 6 Re-hook: rise and swing over to the race area.
  shot(T.asli - 10, [4.96, 8.16, 13.55], [7.49, -0.49, 1.11], 0.08, 30),
  // 7 Over your shoulder: typing the form.
  shot(T.naam - 12, [7.39, 2.24, 7.27], [6.79, 1.25, 1.69], 0.05),
  // 8 The bot desk.
  shot(F("Aur kuch") - 10, [11.94, 1.96, 7.05], [10.33, 0.46, -0.24], 0.06, 28),
  // 9 Bot screen close: auto login / fill / captcha.
  shot(T.autoLogin - 14, [10.43, 1.91, 4.51], [10.21, 1.31, -0.74], 0.04),
  // 10 Wide along the path: bot requests shoot down the conveyor first.
  shot(F("Aur thik") - 10, [22.81, 6.85, 6.28], [5.95, -0.35, -0.61], 0.1, 28),
  // 11 The seat board: FULL, your request lands on WL.
  shot(T.jabTak - 10, [6.5, 2.22, 11.91], [1.08, 0.95, 0.12], 0.07),
  // 12 IRCTC's fix: the gate rises.
  shot(T.fix - 10, [9.32, 4.05, 14.69], [2.99, 0.06, 0.69], 0.08),
  // 13 Aadhaar + OTP close.
  shot(F("Ab Tatkal") - 10, [4.3, 1.66, 5.82], [3.58, 1.0, 0.05], 0.05),
  // 14 Agents blocked for 30 minutes.
  shot(T.tees - 10, [10.52, 2.77, 8.12], [8.96, 0.38, 0], 0.07),
  // 15 Fake IDs into the bin.
  shot(T.karodon - 10, [14.6, 1.7, 8.6], [12.0, 0.5, 2.6], 0.06),
  // 16 Ask: you, with the comment bubble.
  shot(T.ask - 10, [8.02, 2.62, 14.04], [6.75, 0.87, 2.61], 0.08),
  // 17 Your turn: Master List + UPI ready.
  shot(T.baari - 10, [7.37, 2.24, 7.27], [6.79, 1.25, 1.69], 0.05),
  // 18 Payoff: your request flies in first, seat goes green.
  shot(T.kyunki - 10, [5.42, 2.6, 9.55], [0.9, 1.7, 0.12], 0.07, 24),
  // 19 Loop: back on the hook framing (frame 0 pose).
  { from: T.warna - 12, pos: HOOK_POSE.pos, target: HOOK_POSE.target, moveFrames: 30 },
];
const poseAt = makeCameraTrack(SHOTS, DURATION);

// ---- Overlays ----------------------------------------------------------------------
const tokCallout = (t: Tok) => (f: number): Vec3 => {
  const p = tokPos(t, f) ?? [DOOR_X, TOKEN_Y, 0];
  return [p[0], p[1] + 0.3, p[2]];
};
const CALLOUTS: CalloutSpec[] = [
  { from: T.waiting, to: F("Tum late") - 12, label: "Waiting List", point: [HOOK_X + 0.5, 1.6, 0.1], dx: 150, dy: 260, color: RED },
  { from: T.machines, to: T.tatkal - 14, label: "Bot", point: (f) => [runnerX(f), 0.7, 1.2], dx: 60, dy: -260, color: ORANGE },
  { from: T.sirf, to: F("Aur dus") - 12, label: "Limited Tatkal seats", point: [COACH_X, 1.35, 0.7], dx: -60, dy: -300, color: GREEN },
  { from: T.lakhon, to: F("Server") - 12, label: "Lakhon logins", point: [-2.6, 0.5, 0.8], dx: -40, dy: 220 },
  { from: T.queue, to: T.asli - 12, label: "Queue", point: [3.2, 0.5, 0], dx: 80, dy: 200 },
  { from: T.pehle, to: T.asli - 12, label: "#1 → seat", point: [BOARD[0] - 0.85, BOARD[1] - 0.2, BOARD[2]], dx: 110, dy: 300, color: BLUE },
  { from: T.naam, to: T.agents - 12, label: "You", point: [HUMAN[0] - 0.62, 1.55, HUMAN[2] + 0.85], dx: -220, dy: 120 },
  { from: T.bots, to: F("Ye pehle") - 12, label: "Bots", point: [BOT[0] - 0.4, 1.5, BOT[2] + 0.6], dx: -230, dy: -120, color: ORANGE },
  { from: T.illegal, to: F("Ye pehle") - 12, label: "Illegal software", point: [BOT[0] + 0.4, 1.5, BOT[2] + 0.6], dx: 40, dy: 260, color: RED },
  { from: T.second, to: T.jabTak - 12, label: "< 1 second", point: tokCallout(BOT_TOKENS[0]), dx: 40, dy: 260, color: RED },
  { from: arriveAt(YOU_WL) - 4, to: T.fix - 12, label: "WL 47", point: [BOARD[0] + 0.6, BOARD[1] - 0.35, BOARD[2]], dx: 40, dy: 300, color: RED },
  { from: T.aadhaar, to: T.tees - 12, label: "Aadhaar verified", point: [GATE_X - 0.35, 1.45, 0.3], dx: -60, dy: -280, color: GREEN },
  { from: T.otp, to: T.tees - 12, label: "OTP", point: [GATE_X + 0.35, 1.45, 0.3], dx: 80, dy: 260, color: GREEN },
  { from: T.fake, to: T.ask - 12, label: "Fake IDs", point: [BIN[0] - 1.1, 0.5, BIN[2]], dx: -60, dy: -260, color: RED },
  { from: T.master, to: T.kyunki - 12, label: "Master List", point: [HUMAN[0] - 0.35, 2.05, HUMAN[2] - 0.38], dx: -100, dy: -260, color: GREEN },
  { from: T.upi, to: T.kyunki - 12, label: "UPI ready", point: [HUMAN[0] + 0.35, 1.45, HUMAN[2] - 0.38], dx: 60, dy: 280, color: GREEN },
  { from: T.taiyaari, to: T.warna - 8, label: "Confirmed ✓", point: [BOARD[0] + 0.2, BOARD[1] - 0.3, BOARD[2]], dx: 170, dy: 140, color: GREEN },
];

const SECTIONS = [
  { from: 0, label: "10:00 AM" },
  { from: T.tatkal - 12, label: "The train" },
  { from: F("Aur dus") - 10, label: "Login rush" },
  { from: T.asli - 10, label: "The race" },
  { from: F("Aur kuch") - 10, label: "Bot desk" },
  { from: F("Aur thik") - 10, label: "The race" },
  { from: T.fix - 10, label: "IRCTC's fix" },
  { from: T.ask - 10, label: "Your Tatkal" },
  { from: T.baari - 10, label: "Your move" },
  { from: T.warna - 12, label: "10:00 AM" },
];

// ---- Sound effects ---------------------------------------------------------------------
const CUTS = cutCues(SHOTS);
const ACCENTS: SfxCue[] = [
  { at: T.baje, sound: "click-ui" }, // clock flips to 10:00:00
  { at: T.click + 4, sound: "click-ui" }, // tap
  { at: T.waiting, sound: "pop-hard" }, // WL stamp
  { at: T.machines, sound: "whoosh-fast", volume: 0.8 }, // bot zips past
  { at: T.lakhon, sound: "tech-slide", volume: 1.1 }, // crowd floods in
  { at: T.second, sound: "whoosh-punchy" }, // bot requests fire
  { at: arriveAt(YOU_WL), sound: "pop-hard" }, // WL
  { at: T.fix + 2, sound: "tech-slide", volume: 1.2 }, // gate rises
  { at: T.noBook, sound: "pop-hard", volume: 0.9 }, // barrier slams
  { at: T.block, sound: "impact-whoosh", volume: 0.8 }, // IDs into bin
  { at: T.ask, sound: "pop-bubble" }, // comment bubble
  { at: T.taiyaari - 34, sound: "swoosh-soft" }, // your request flies
  { at: T.taiyaari - 18, sound: "riser-short", volume: 0.8 },
  { at: T.taiyaari, sound: "impact-zoom" },
];
export const SFX: SfxCue[] = [
  ...CUTS,
  ...ACCENTS,
  ...popCues(CALLOUTS.map((c) => c.from), { avoid: [...CUTS, ...ACCENTS] }),
];

// ---- Canvas helpers -----------------------------------------------------------------
type Ctx = CanvasRenderingContext2D;
const panel = (ctx: Ctx, w: number, h: number, bg: string, border: string, bw = 14) => {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.lineWidth = bw;
  ctx.strokeStyle = border;
  ctx.strokeRect(bw / 2, bw / 2, w - bw, h - bw);
};
const centerText = (ctx: Ctx, text: string, x: number, y: number, font: string, color: string) => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
};

// ---- 3D pieces ------------------------------------------------------------------------
const Mat: React.FC<{ c: string; e?: string; ei?: number; r?: number; m?: number }> = ({
  c,
  e,
  ei = 0,
  r = 0.85,
  m = 0,
}) => <meshStandardMaterial color={c} emissive={e ?? "#000000"} emissiveIntensity={ei} roughness={r} metalness={m} />;

const Box: React.FC<{ args: Vec3; p?: Vec3; c: string; e?: string; ei?: number; rot?: Vec3 }> = ({ args, p, c, e, ei, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={args} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);

/** Text panel: a plane with a canvas texture. */
const Label: React.FC<{
  w: number;
  h: number;
  px?: number;
  draw: (ctx: Ctx, w: number, h: number) => void;
  deps?: unknown[];
  p?: Vec3;
  rot?: Vec3;
}> = ({ w, h, px = 400, draw, deps = [], p, rot }) => {
  const tex = useCanvasTexture(Math.round(w * px), Math.round(h * px), draw, deps);
  return (
    <mesh position={p} rotation={rot}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent />
    </mesh>
  );
};

/** Chunky clay person (seated or standing). */
const Person: React.FC<{ p: Vec3; c: string; s?: number; rotY?: number; seated?: boolean }> = ({ p, c, s = 1, rotY = 0, seated }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    {seated && <Box args={[0.55, 0.5, 0.5]} p={[0, 0.25, 0]} c={SLATE_2} />}
    <mesh position={[0, seated ? 0.85 : 0.55, 0]} castShadow>
      <capsuleGeometry args={[0.24, seated ? 0.4 : 0.55, 6, 16]} />
      <Mat c={c} />
    </mesh>
    <mesh position={[0, seated ? 1.42 : 1.25, 0]} castShadow>
      <sphereGeometry args={[0.2, 20, 20]} />
      <Mat c="#C99D78" />
    </mesh>
    <mesh position={[0, seated ? 1.52 : 1.35, 0.02]} castShadow>
      <sphereGeometry args={[0.205, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <Mat c="#2A2520" />
    </mesh>
  </group>
);

/** Boxy clay robot. */
const Bot: React.FC<{ p: Vec3; s?: number; rotY?: number; eye?: string; bob?: number }> = ({ p, s = 1, rotY = 0, eye = ORANGE, bob = 0 }) => {
  const face = useCanvasTexture(
    240,
    160,
    (ctx, w, h) => {
      ctx.fillStyle = "#1B1E23";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = eye;
      ctx.beginPath();
      ctx.roundRect(50, 45, 46, 60, 14);
      ctx.roundRect(w - 96, 45, 46, 60, 14);
      ctx.fill();
    },
    [eye],
  );
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, rotY, 0]} scale={s}>
      <Box args={[0.5, 0.55, 0.4]} p={[0, 0.45, 0]} c={ORANGE} />
      <Box args={[0.14, 0.18, 0.14]} p={[-0.13, 0.1, 0]} c={SLATE} />
      <Box args={[0.14, 0.18, 0.14]} p={[0.13, 0.1, 0]} c={SLATE} />
      <Box args={[0.5, 0.38, 0.4]} p={[0, 0.95, 0]} c={SLATE} />
      <mesh position={[0, 0.95, 0.201]}>
        <planeGeometry args={[0.44, 0.3]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
      <Box args={[0.04, 0.2, 0.04]} p={[0, 1.24, 0]} c={SLATE_2} />
      <mesh position={[0, 1.38, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <Mat c={eye} e={eye} ei={1.2} />
      </mesh>
    </group>
  );
};

// ---- Hook: phone + station clock ----------------------------------------------------
const clockText = (f: number) => {
  if (f >= T.warna - 12) return f >= DURATION - 14 ? "09:59:59" : "09:59:58";
  return f >= T.baje ? "10:00:00" : "09:59:59";
};
const phoneStage = (f: number) =>
  f >= T.warna - 12 ? 0 : f >= T.waiting ? 2 : f >= T.click + 4 ? 1 : 0;

const StationClock: React.FC = () => {
  const frame = useCurrentFrame();
  const txt = clockText(frame);
  const flash = txt === "10:00:00" ? 1 - ramp(frame, T.baje, T.baje + 14) : 0;
  return (
    <group position={[HOOK_X, 0, -0.1]}>
      {[-0.8, 0.8].map((x) => (
        <Box key={x} args={[0.06, 1.0, 0.06]} p={[x, 4.95, 0]} c={SLATE_2} />
      ))}
      <Box args={[2.2, 0.72, 0.22]} p={[0, 4.15, 0]} c={SLATE} />
      <Label
        w={2.0}
        h={0.56}
        p={[0, 4.15, 0.115]}
        deps={[txt, flash > 0.5]}
        draw={(ctx, w, h) => {
          ctx.fillStyle = "#120C0B";
          ctx.fillRect(0, 0, w, h);
          ctx.shadowColor = LED;
          ctx.shadowBlur = flash > 0.5 ? 40 : 18;
          centerText(ctx, txt, w / 2, h / 2 + 4, `700 ${Math.round(h * 0.7)}px ${MONO}`, LED);
        }}
      />
    </group>
  );
};

const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const stage = phoneStage(frame);
  const spin = Math.floor(frame / 4) % 8;
  const tex = useCanvasTexture(
    600,
    1120,
    (ctx, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = COACH_BLUE;
      ctx.fillRect(0, 0, w, 130);
      centerText(ctx, "IRCTC · TATKAL", w / 2, 68, `800 44px ${SANS}`, "#FFFFFF");
      ctx.textAlign = "left";
      ctx.fillStyle = SLATE;
      ctx.font = `800 46px ${SANS}`;
      ctx.fillText("12951 Rajdhani", 44, 220);
      ctx.font = `600 34px ${SANS}`;
      ctx.fillStyle = "#6B6F76";
      ctx.fillText("NDLS → MMCT · 3A", 44, 280);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.roundRect(40, 330, w - 80, 150, 24);
      ctx.fill();
      if (stage < 2) {
        centerText(ctx, "AVAILABLE 6", w / 2, 405, `900 56px ${SANS}`, GREEN);
      } else {
        centerText(ctx, "WL 47", w / 2, 405, `900 72px ${SANS}`, RED);
      }
      // button / state
      if (stage === 0) {
        ctx.fillStyle = ORANGE;
        ctx.beginPath();
        ctx.roundRect(60, 820, w - 120, 150, 30);
        ctx.fill();
        centerText(ctx, "BOOK NOW", w / 2, 897, `900 62px ${SANS}`, "#FFFFFF");
      } else if (stage === 1) {
        ctx.fillStyle = "#C47020";
        ctx.beginPath();
        ctx.roundRect(70, 828, w - 140, 136, 30);
        ctx.fill();
        for (let k = 0; k < 8; k++) {
          ctx.fillStyle = k === spin ? "#FFFFFF" : "rgba(255,255,255,0.35)";
          ctx.beginPath();
          const a = (k / 8) * Math.PI * 2;
          ctx.arc(w / 2 + Math.cos(a) * 40, 896 + Math.sin(a) * 40, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.save();
        ctx.translate(w / 2, 760);
        ctx.rotate(-0.18);
        ctx.strokeStyle = RED;
        ctx.lineWidth = 14;
        ctx.strokeRect(-230, -110, 460, 220);
        centerText(ctx, "WAITING", 0, -38, `900 74px ${SANS}`, RED);
        centerText(ctx, "LIST", 0, 50, `900 74px ${SANS}`, RED);
        ctx.restore();
      }
    },
    [stage, stage === 1 ? spin : 0],
  );
  const stamp = stage === 2 ? spring({ frame: frame - T.waiting, fps: 30, config: { damping: 10, stiffness: 170 } }) : 1;
  return (
    <group position={[HOOK_X, 0, 0]}>
      <Box args={[1.1, 0.12, 0.7]} p={[0, 0.06, 0]} c={SLATE_2} />
      <Box args={[0.3, 0.45, 0.2]} p={[0, 0.3, -0.12]} c={SLATE_2} />
      <group position={[0, 1.95, 0]} rotation={[-0.06, 0, 0]} scale={stage === 2 ? 0.97 + 0.03 * stamp : 1}>
        <Box args={[1.6, 2.86, 0.14]} c={SLATE} />
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[1.44, 2.69]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Fingertip that taps BOOK NOW. */
const Finger: React.FC = () => {
  const frame = useCurrentFrame();
  const inT = eramp(frame, T.click - 18, T.click + 2);
  const press = Math.sin(Math.PI * ramp(frame, T.click + 2, T.click + 10));
  const outT = eramp(frame, T.click + 14, T.click + 30);
  if (inT <= 0 || outT >= 1) return null;
  const k = inT * (1 - outT);
  return (
    <group position={[HOOK_X + 0.9 - 0.6 * k, 0.4 + 0.95 * k, 0.55 - press * 0.12]} rotation={[0.9, 0, 0.5]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.11, 0.7, 6, 16]} />
        <Mat c="#C99D78" />
      </mesh>
    </group>
  );
};

const runnerX = (f: number) => interpolate(f, [T.machines - 6, T.machines + 26], [HOOK_X - 1.8, HOOK_X + 1.8], clamp);
const RunnerBot: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < T.machines - 6 || frame > T.machines + 26) return null;
  return <Bot p={[runnerX(frame), Math.abs(Math.sin(frame / 2)) * 0.12, 1.2]} s={0.55} rotY={Math.PI / 2} />;
};

// ---- The coach ----------------------------------------------------------------------
const Coach: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = ramp(frame, T.sirf - 4, T.sirf + 8);
  return (
    <group position={[COACH_X, 0, 0]}>
      {/* rails */}
      {[-0.45, 0.45].map((z) => (
        <Box key={z} args={[9, 0.06, 0.08]} p={[0, 0.03, z]} c="#8C8F96" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <Box key={i} args={[0.14, 0.04, 1.3]} p={[-4.2 + i * 0.65, 0.02, 0]} c="#9C8F7A" />
      ))}
      {/* wheels */}
      {[-1.3, -0.8, 0.8, 1.3].map((x) =>
        [-0.5, 0.5].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.25, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 20]} />
            <Mat c={SLATE} />
          </mesh>
        )),
      )}
      {/* body */}
      <Box args={[3.8, 1.5, 1.3]} p={[0, 1.2, 0]} c={COACH_BLUE} />
      <Box args={[3.9, 0.14, 1.36]} p={[0, 2.0, 0]} c={CREAM} />
      <Box args={[3.8, 0.1, 1.31]} p={[0, 0.62, 0]} c={CREAM} />
      {/* 6 Tatkal windows */}
      {Array.from({ length: 6 }, (_, i) => {
        const s = seatAt(i, frame);
        const col = s === "free" ? GREEN : SEAT_COL[s];
        return (
          <mesh key={i} position={[-1.45 + i * 0.58, 1.32, 0.66]}>
            <boxGeometry args={[0.42, 0.46, 0.03]} />
            <Mat c={s === "free" ? "#BFE8D2" : col} e={col} ei={glow * (s === "free" ? 0.9 : 0.6)} />
          </mesh>
        );
      })}
      <Label
        w={1.6}
        h={0.36}
        p={[0, 2.33, 0]}
        draw={(ctx, w, h) => {
          panel(ctx, w, h, PAPER, ORANGE, 10);
          centerText(ctx, "TATKAL QUOTA", w / 2, h / 2 + 2, `900 ${Math.round(h * 0.46)}px ${SANS}`, SLATE);
        }}
      />
      <Box args={[0.06, 0.2, 0.06]} p={[0, 2.12, 0]} c={SLATE_2} />
    </group>
  );
};

// ---- Login crowd ----------------------------------------------------------------------
const CROWD = (() => {
  const r = seeded(21);
  const cols = ["#6E7B8B", "#9C8F7A", "#A3685A", "#5F6B78", "#8D8371", "#7A6E9C", "#4F7A6B"];
  return Array.from({ length: 46 }, () => ({
    x: -4.8 + r() * 3.3,
    z: -1.6 + r() * 4.0,
    d: Math.floor(r() * 26),
    c: cols[Math.floor(r() * cols.length)],
    ph: r() * 6,
  }));
})();

const Crowd: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < T.lakhon - 10 || frame > T.asli + 10) return null;
  return (
    <>
      {CROWD.map((p, i) => {
        const up = spring({ frame: frame - (T.lakhon - 6 + p.d), fps, config: { damping: 12, stiffness: 160 } });
        if (up <= 0.01) return null;
        const push = eramp(frame, T.login - 10 + p.d * 0.5, T.login + 30 + p.d * 0.5);
        const x = p.x + push * (-0.9 - p.x) * 0.55;
        const z = p.z + push * (0.4 - p.z) * 0.3;
        const hop = Math.abs(Math.sin(frame / 3 + p.ph)) * 0.08 * push;
        return <Person key={i} p={[x, hop, z]} c={p.c} s={0.36 * up} rotY={Math.PI / 2} />;
      })}
    </>
  );
};

// ---- Server + seat board + conveyor -------------------------------------------------------
const Server: React.FC = () => {
  const frame = useCurrentFrame();
  const load = ramp(frame, T.login - 6, T.login + 6) * (1 - ramp(frame, T.queue, T.queue + 20));
  const shake = load * Math.sin(frame * 2.1) * 0.03;
  return (
    <group position={[SERVER_X + shake, 0, 0]}>
      <Box args={[1.6, 2.8, 1.4]} p={[0, 1.4, -0.2]} c={SLATE} />
      {/* LED rows */}
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => {
          const on = (Math.floor(frame / (3 + ((r + c) % 3))) + r * 3 + c) % 4 !== 0;
          const col = load > 0.3 ? RED : GREEN;
          return (
            <mesh key={`${r}${c}`} position={[-0.5 + c * 0.25, 0.5 + r * 0.38, 0.51]}>
              <boxGeometry args={[0.12, 0.06, 0.02]} />
              <Mat c={on ? col : "#3A3F48"} e={col} ei={on ? 1.1 : 0} />
            </mesh>
          );
        }),
      )}
      {/* door on the +x face */}
      <Box args={[0.04, 0.7, 0.6]} p={[0.81, 0.4, 0]} c="#1B1E23" />
      <Label
        w={1.4}
        h={0.32}
        p={[0, 2.55, 0.51]}
        draw={(ctx, w, h) => {
          ctx.fillStyle = "#1B1E23";
          ctx.fillRect(0, 0, w, h);
          centerText(ctx, "IRCTC SERVER", w / 2, h / 2 + 2, `900 ${Math.round(h * 0.5)}px ${SANS}`, "#F4F1EA");
        }}
      />
    </group>
  );
};

const SeatBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const seats = Array.from({ length: 6 }, (_, i) => seatAt(i, frame));
  const left = seats.filter((s) => s === "free").length;
  const wl = wlShown(frame);
  const key = seats.join(",") + wl;
  const youPop = seats[2] === "you" ? spring({ frame: frame - T.taiyaari, fps: 30, config: { damping: 9, stiffness: 160 } }) : 1;
  return (
    <group position={BOARD} scale={seats[2] === "you" ? 0.92 + 0.08 * youPop : 1}>
      <Box args={[0.06, 0.5, 0.06]} p={[0, -0.75, -0.2]} c={SLATE_2} />
      <Box args={[2.5, 1.12, 0.12]} p={[0, 0, -0.07]} c={SLATE} />
      <Label
        w={2.36}
        h={0.98}
        deps={[key]}
        draw={(ctx, w, h) => {
          ctx.fillStyle = PAPER;
          ctx.fillRect(0, 0, w, h);
          const head = left === 0 ? "TATKAL · FULL" : `TATKAL · ${left} LEFT`;
          ctx.fillStyle = left === 0 ? RED : SLATE;
          ctx.fillRect(0, 0, w, h * 0.3);
          centerText(ctx, head, w / 2, h * 0.16, `900 ${Math.round(h * 0.19)}px ${SANS}`, "#FFFFFF");
          const sw = (w - 70) / 6;
          seats.forEach((s, i) => {
            const x = 35 + i * sw + 6;
            const y = h * 0.4;
            ctx.fillStyle = SEAT_COL[s];
            ctx.strokeStyle = s === "free" ? GREEN : SEAT_COL[s];
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.roundRect(x, y, sw - 12, h * 0.48, 14);
            ctx.fill();
            ctx.stroke();
            const t = s === "free" ? `${i + 1}` : s === "bot" ? "BOT" : s === "you" ? "YOU" : "#1";
            centerText(ctx, t, x + (sw - 12) / 2, y + h * 0.24, `900 ${Math.round(h * (s === "free" ? 0.2 : 0.14))}px ${SANS}`, s === "free" ? GREEN : "#FFFFFF");
          });
        }}
      />
    </group>
  );
};

const Conveyor: React.FC = () => {
  const frame = useCurrentFrame();
  const len = ENTRY_X - DOOR_X + 0.6;
  const cx = (ENTRY_X + DOOR_X) / 2 + 0.3;
  return (
    <>
      <Box args={[len, 0.14, 0.8]} p={[cx, 0.07, 0]} c={SLATE_2} />
      {Array.from({ length: 12 }, (_, i) => {
        const off = ((-(frame * 0.03) + i * 0.4) % len + len) % len - len / 2;
        return <Box key={i} args={[0.05, 0.02, 0.72]} p={[cx + off, 0.15, 0]} c="#4A505A" />;
      })}
    </>
  );
};

const TOKEN_COL: Record<Kind, string> = { crowd: BLUE, you: GREEN, bot: RED };
const Token: React.FC<{ p: Vec3; kind: Kind; label: string; s?: number }> = ({ p, kind, label, s = 1 }) => (
  <group position={p} scale={s}>
    <Box args={[0.42, 0.5, 0.08]} c={TOKEN_COL[kind]} e={TOKEN_COL[kind]} ei={0.25} />
    <Label
      w={0.4}
      h={0.48}
      p={[0, 0, 0.045]}
      deps={[label, kind]}
      draw={(ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        centerText(ctx, "REQ", w / 2, h * 0.3, `800 ${Math.round(h * 0.16)}px ${MONO}`, "rgba(255,255,255,0.85)");
        centerText(ctx, label, w / 2, h * 0.62, `900 ${Math.round(h * (label.length > 2 ? 0.22 : 0.3))}px ${SANS}`, "#FFFFFF");
      }}
    />
  </group>
);

/** Queue scene: #1..#6 waiting; #1 goes in first. */
const QueueTokens: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < T.queue - 40 || frame > T.asli + 24) return null;
  const gone = 1 - ramp(frame, T.asli + 8, T.asli + 24);
  const step = eramp(frame, T.pehle + 4, T.pehle + 16);
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const pop = spring({ frame: frame - (T.queue - 34 + i * 4), fps, config: { damping: 12, stiffness: 150 } });
        let x = DOOR_X + 0.55 + i * 0.6 - step * 0.6;
        if (i === 0) {
          x = DOOR_X + 0.55 - step * 0.55;
          if (step >= 0.98) return null;
        }
        return <Token key={i} p={[x, TOKEN_Y, 0]} kind="crowd" label={`#${i + 1}`} s={pop * gone * (i === 0 ? 1 - step * 0.5 : 1)} />;
      })}
    </>
  );
};

const FlyingTokens: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {FLYING.map((t, i) => {
        const p = tokPos(t, frame);
        if (!p) return null;
        const spin = t.blocked && frame > t.start + t.hop ? (frame - t.start - t.hop) * 0.25 : 0;
        return (
          <group key={i} rotation={[0, 0, 0]}>
            <group position={p} rotation={[spin, 0, spin * 0.6]}>
              <Token p={[0, 0, 0]} kind={t.kind} label={t.label} />
            </group>
          </group>
        );
      })}
    </>
  );
};

// ---- Desks ------------------------------------------------------------------------------
type FormState = { name: string; age: string; berth: string; cap: string; timer: string; status: string; tone: "idle" | "work" | "bad" | "good" };
const typed = (full: string, f: number, a: number, dur: number) => full.slice(0, Math.round(full.length * ramp(f, a, a + dur)));
const mmss = (s: number) => `00:${String(Math.min(59, Math.floor(s))).padStart(2, "0")}`;

const humanForm = (f: number): FormState => {
  if (f >= NEW_DAY) {
    const done = f >= T.taiyaari;
    return {
      name: "Rahul S. (Master List)",
      age: "34",
      berth: "Lower",
      cap: "✓ auto",
      timer: done ? "00:07" : mmss(ramp(f, T.master, T.taiyaari) * 7),
      status: done ? "CNF ✓ B2 · 34" : f >= T.upi ? "UPI READY ✓" : "MASTER LIST ✓",
      tone: done ? "good" : "good",
    };
  }
  if (f < T.naam - 8) return { name: "", age: "", berth: "", cap: "", timer: "00:00", status: "10:00 · TATKAL OPEN", tone: "idle" };
  const secs = interpolate(f, [T.naam - 8, T.minute, T.bhara], [0, 60, 84], clamp);
  const timer = secs >= 60 ? `01:${String(Math.floor(secs - 60)).padStart(2, "0")}` : mmss(secs);
  const wl = f >= arriveAt(YOU_WL);
  return {
    name: typed("Rahul Sharma", f, T.naam, 30),
    age: typed("34", f, T.age, 6),
    berth: typed("Lower", f, T.berth, 10),
    cap: typed("x7Kp2", f, T.captcha + 6, 18),
    timer,
    status: wl ? "WL 47 ✕" : f >= T.bhara - 4 ? "SUBMITTING…" : "TYPING…",
    tone: wl ? "bad" : "work",
  };
};
const botForm = (f: number): FormState => {
  const loggedIn = f >= T.autoLogin;
  const filled = f >= T.autoForm;
  const solved = f >= T.autoCaptcha;
  const sent = f >= T.second;
  const blocked = f >= T.tees - 10;
  return {
    name: filled ? "Passenger 1–4" : "",
    age: filled ? "auto" : "",
    berth: filled ? "auto" : "",
    cap: solved ? "✓ solved" : "",
    timer: sent ? "00:00.8" : "09:59:58",
    status: blocked ? "BLOCKED ✕" : sent ? "SENT ✓" : loggedIn ? "LOGGED IN ✓" : "BOT READY",
    tone: blocked ? "bad" : sent || loggedIn ? "good" : "idle",
  };
};

const FormScreen: React.FC<{ state: FormState; title: string; accent: string }> = ({ state, title, accent }) => {
  const key = JSON.stringify(state);
  const tex = useCanvasTexture(
    760,
    560,
    (ctx, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 78);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 36px ${SANS}`;
      ctx.fillText(title, 28, 41);
      ctx.textAlign = "right";
      ctx.font = `800 36px ${MONO}`;
      ctx.fillText(`⏱ ${state.timer}`, w - 24, 41);
      const rows: [string, string][] = [
        ["Name", state.name],
        ["Age", state.age],
        ["Berth", state.berth],
        ["Captcha", state.cap],
      ];
      rows.forEach(([k, v], i) => {
        const y = 112 + i * 84;
        ctx.textAlign = "left";
        ctx.fillStyle = "#6B6F76";
        ctx.font = `700 28px ${SANS}`;
        ctx.fillText(k, 28, y + 32);
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#C9C2B5";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(190, y, w - 220, 64, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = SLATE;
        ctx.font = `800 32px ${k === "Captcha" ? MONO : SANS}`;
        ctx.fillText(v, 208, y + 34);
      });
      const tone = { idle: SLATE_2, work: ORANGE, bad: RED, good: GREEN }[state.tone];
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.roundRect(28, h - 112, w - 56, 86, 18);
      ctx.fill();
      centerText(ctx, state.status, w / 2, h - 68, `900 44px ${SANS}`, "#FFFFFF");
    },
    [key],
  );
  return (
    <mesh position={[0, 0, 0.041]}>
      <planeGeometry args={[1.62, 1.19]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const Desk: React.FC<{ at: Vec3; children?: React.ReactNode; state: FormState; title: string; accent: string }> = ({ at, children, state, title, accent }) => (
  <group position={at}>
    <Box args={[2.0, 0.1, 1.0]} p={[0, 0.85, 0]} c="#B9AE9C" />
    {[-0.9, 0.9].map((x) => [-0.4, 0.4].map((z) => <Box key={`${x}${z}`} args={[0.08, 0.8, 0.08]} p={[x, 0.4, z]} c={SLATE_2} />))}
    {/* monitor */}
    <Box args={[0.12, 0.3, 0.12]} p={[0, 1.05, -0.38]} c={SLATE_2} />
    <group position={[0, 1.75, -0.4]}>
      <Box args={[1.74, 1.3, 0.08]} c={SLATE} />
      <FormScreen state={state} title={title} accent={accent} />
    </group>
    {children}
  </group>
);

const HumanDesk: React.FC = () => {
  const frame = useCurrentFrame();
  const typing = frame >= T.naam && frame < T.bhara ? Math.sin(frame * 1.3) * 0.02 : 0;
  return (
    <Desk at={HUMAN} state={humanForm(frame)} title="IRCTC · Tatkal" accent={COACH_BLUE}>
      <Box args={[0.9, 0.04, 0.32]} p={[0, 0.92, 0.12]} c={SLATE_2} />
      <Person p={[-0.62, typing, 0.85]} c={BLUE} seated rotY={Math.PI} />
    </Desk>
  );
};

const BotDesk: React.FC = () => {
  const frame = useCurrentFrame();
  const eye = frame >= T.tees - 10 ? RED : ORANGE;
  return (
    <Desk at={BOT} state={botForm(frame)} title="AUTO-BOOK v9" accent={RED}>
      <Bot p={[-0.45, 0, 0.75]} rotY={Math.PI} eye={eye} bob={Math.abs(Math.sin(frame / 5)) * 0.04} />
      <Bot p={[0.5, 0, 0.8]} rotY={Math.PI} eye={eye} s={0.9} bob={Math.abs(Math.sin(frame / 5 + 1)) * 0.04} />
    </Desk>
  );
};

// ---- IRCTC's fix ----------------------------------------------------------------------------
const Gate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = spring({ frame: frame - T.fix, fps, config: { damping: 13, stiffness: 110 } });
  if (up <= 0.01) return null;
  const scan = 0.6 + 0.6 * Math.sin(frame / 4);
  return (
    <group position={[GATE_X, (up - 1) * 2.2, 0]}>
      {[-0.55, 0.55].map((z) => (
        <Box key={z} args={[0.22, 1.4, 0.22]} p={[0, 0.7, z]} c={SLATE} />
      ))}
      <Box args={[0.3, 0.2, 1.32]} p={[0, 1.45, 0]} c={SLATE} />
      <mesh position={[-0.12, 1.25, 0]}>
        <boxGeometry args={[0.03, 0.04, 0.9]} />
        <Mat c={GREEN} e={GREEN} ei={scan * 2} />
      </mesh>
      {/* two panels on top: Aadhaar card + OTP */}
      <group position={[0, 1.95, 0.12]}>
        <Box args={[1.65, 0.82, 0.08]} p={[0, 0, -0.06]} c={SLATE} />
        <Label
          w={0.76}
          h={0.72}
          p={[-0.4, 0, 0]}
          draw={(ctx, w, h) => {
            panel(ctx, w, h, PAPER, GREEN, 10);
            ctx.fillStyle = "#C99D78";
            ctx.beginPath();
            ctx.arc(w * 0.27, h * 0.42, h * 0.14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#C9C2B5";
            [0.3, 0.42, 0.54].forEach((y) => ctx.fillRect(w * 0.48, h * y, w * 0.4, h * 0.06));
            centerText(ctx, "AADHAAR ✓", w / 2, h * 0.82, `900 ${Math.round(h * 0.13)}px ${SANS}`, GREEN);
          }}
        />
        <Label
          w={0.76}
          h={0.72}
          p={[0.4, 0, 0]}
          draw={(ctx, w, h) => {
            panel(ctx, w, h, PAPER, GREEN, 10);
            centerText(ctx, "OTP", w / 2, h * 0.24, `800 ${Math.round(h * 0.13)}px ${SANS}`, "#6B6F76");
            centerText(ctx, "4 8 2 9", w / 2, h * 0.5, `900 ${Math.round(h * 0.2)}px ${MONO}`, SLATE);
            centerText(ctx, "✓", w / 2, h * 0.8, `900 ${Math.round(h * 0.2)}px ${SANS}`, GREEN);
          }}
        />
      </group>
    </group>
  );
};

const Barrier: React.FC = () => {
  const frame = useCurrentFrame();
  const drop = eramp(frame, T.tees - 6, T.tees + 8);
  if (frame < T.fix || frame > T.ask - 12) return null;
  return (
    <group position={[BARRIER_X, 0, BOT[2] + 0.9]}>
      <Box args={[0.25, 1.1, 0.25]} p={[0, 0.55, -1.2]} c={SLATE} />
      <group position={[0, 1.0, -1.2]} rotation={[(1 - drop) * -1.35, 0, 0]}>
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} args={[0.1, 0.12, 0.42]} p={[0, 0, 0.25 + i * 0.4]} c={i % 2 ? PAPER : RED} />
        ))}
      </group>
      <Label
        w={1.5}
        h={0.62}
        p={[0, 1.75, -1.2]}
        draw={(ctx, w, h) => {
          panel(ctx, w, h, RED, "#B3332A", 10);
          centerText(ctx, "AGENTS ✕", w / 2, h * 0.36, `900 ${Math.round(h * 0.3)}px ${SANS}`, "#FFFFFF");
          centerText(ctx, "10:00 – 10:30", w / 2, h * 0.72, `800 ${Math.round(h * 0.22)}px ${MONO}`, "#FFFFFF");
        }}
      />
    </group>
  );
};

const IdBin: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const show = spring({ frame: frame - (T.fix + 20), fps, config: { damping: 14 } });
  if (show <= 0.01) return null;
  const cards = Array.from({ length: 10 }, (_, i) => i);
  return (
    <group position={BIN} scale={show}>
      {/* bin */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.45, 1.0, 28, 1, true]} />
        <meshStandardMaterial color={SLATE} roughness={0.8} side={2} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.05, 28]} />
        <Mat c={SLATE_2} />
      </mesh>
      <Label
        w={1.1}
        h={0.36}
        p={[0, 0.6, 0.56]}
        draw={(ctx, w, h) => {
          panel(ctx, w, h, RED, "#B3332A", 8);
          centerText(ctx, "BLOCKED", w / 2, h / 2 + 2, `900 ${Math.round(h * 0.5)}px ${SANS}`, "#FFFFFF");
        }}
      />
      {/* fake ID cards: stack beside the bin, then fly in */}
      {cards.map((i) => {
        const a = T.block - 8 + i * 3;
        const t = eramp(frame, a, a + 14);
        const start: Vec3 = [-1.1 + (i % 2) * 0.1, 0.06 + i * 0.05, 0.1];
        const p = arc(start, [0, 0.9, 0], t, 0.9);
        if (t >= 1) return null;
        return (
          <group key={i} position={p} rotation={[-Math.PI / 2 + t * 2.5, 0, t * 1.5 + i * 0.2]}>
            <Box args={[0.5, 0.32, 0.03]} c={i % 3 === 0 ? "#F0D9D6" : PAPER} />
            <mesh position={[0, 0, 0.016]}>
              <planeGeometry args={[0.46, 0.28]} />
              <meshBasicMaterial color={RED} transparent opacity={0.0} />
            </mesh>
            <Box args={[0.14, 0.16, 0.01]} p={[-0.13, 0, 0.02]} c="#C99D78" />
            <Box args={[0.2, 0.03, 0.01]} p={[0.1, 0.05, 0.02]} c="#C9C2B5" />
            <Box args={[0.2, 0.03, 0.01]} p={[0.1, -0.03, 0.02]} c={RED} />
          </group>
        );
      })}
    </group>
  );
};

// ---- Ask bubble ---------------------------------------------------------------------------
const AskBubble: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - T.ask, fps, config: { damping: 11, stiffness: 150 } });
  const out = ramp(frame, T.baari - 14, T.baari - 2);
  if (s <= 0.01 || out >= 1) return null;
  return (
    <group position={[HUMAN[0], 3.15 + (1 - s) * 0.4, HUMAN[2] + 0.9]} scale={s * (1 - out)}>
      <Label
        w={2.2}
        h={1.2}
        draw={(ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = PAPER;
          ctx.strokeStyle = SLATE;
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.roundRect(10, 10, w - 20, h * 0.78, 40);
          ctx.moveTo(w * 0.42, h * 0.78 + 6);
          ctx.lineTo(w * 0.5, h - 10);
          ctx.lineTo(w * 0.56, h * 0.78 + 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = PAPER;
          ctx.fillRect(w * 0.42 + 8, h * 0.78 - 8, w * 0.14 - 14, 22);
          centerText(ctx, "Tumhara last Tatkal?", w / 2, h * 0.16, `800 ${Math.round(h * 0.085)}px ${SANS}`, "#6B6F76");
          // two answer pills
          const pill = (cx: number, text: string, col: string) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.roundRect(cx - w * 0.18, h * 0.27, w * 0.36, h * 0.2, 22);
            ctx.fill();
            centerText(ctx, text, cx, h * 0.375, `900 ${Math.round(h * 0.095)}px ${SANS}`, "#FFFFFF");
          };
          pill(w * 0.25, "CONFIRMED", GREEN);
          pill(w * 0.75, "WAITING", RED);
          centerText(ctx, "ya", w * 0.5, h * 0.375, `800 ${Math.round(h * 0.08)}px ${SANS}`, SLATE);
          centerText(ctx, "Comment mein likho ↓", w / 2, h * 0.62, `800 ${Math.round(h * 0.08)}px ${SANS}`, SLATE);
        }}
      />
    </group>
  );
};

const World: React.FC = () => (
  <>
    <StationClock />
    <Phone />
    <Finger />
    <RunnerBot />
    <Coach />
    <Crowd />
    <Server />
    <SeatBoard />
    <Conveyor />
    <QueueTokens />
    <FlyingTokens />
    <Gate />
    <HumanDesk />
    <BotDesk />
    <Barrier />
    <IdBin />
    <AskBubble />
  </>
);

export const TatkalReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: LOOK.bg }}>
    <Audio src={staticFile("tatkal/voiceover.mp3")} />
    <SoundEffects cues={SFX} />
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: LOOK.fov, near: 0.1, far: 200 }}>
      <CameraRig poseAt={poseAt} fov={LOOK.fov} />
      <LookEnvironment look={LOOK} />
      <World />
      <LookEffects look={LOOK} />
    </ThreeCanvas>
    <Callouts items={CALLOUTS} poseAt={poseAt} spec={SPEC} variant={LOOK.callout} color={LOOK.ink} plate={LOOK.plate} />
    <SceneHeader variant="scene" sections={SECTIONS} duration={DURATION} ink={LOOK.ink} accent={ORANGE} />
    <StylishCaptions src="tatkal/captions.json" keywords={KEYWORDS} variant={LOOK.caption} accent={ORANGE} />
  </AbsoluteFill>
);

