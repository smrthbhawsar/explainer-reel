/**
 * "Phone ke andar ek spring" — MEMS accelerometer / step counter sim reel. Single source of timing
 * for the video (src/reels/PhoneSpringReel.tsx) and the soundtrack
 * (scripts/chiptune/phone-spring-score.ts, `npm run sim-audio -- phone-spring`).
 * Import-free, erasable TS only. Times in seconds.
 *
 * Facts: a MEMS accelerometer is a silicon proof mass on micro-springs, sensed by comb-finger
 * capacitors with gaps of about 2 µm (a human hair is ~70 µm). A step counter counts rhythmic
 * acceleration peaks above a threshold, so rhythmic bumps can be counted as steps (better phones
 * filter some of this). The step totals shown are illustrative.
 */

export const FPS = 30;
export const DURATION_S = 31;
export const DURATION = Math.round(DURATION_S * FPS);

export const T = {
  slowing: 3.0,
  slow: 3.6, // chip view, 1/20
  step1: 4.2,
  comb: 9.0, // zoom into the comb fingers
  step2: 9.6,
  real: 14.0, // x20 FASTER! -> walking at real speed with the graph
  auto: 19.0, // sitting in an auto-rickshaw
  bumpy: 23.0, // potholes: rhythmic bumps
  freeze: 27.0,
  slam: 27.35,
  loop: 30.6,
} as const;

/** Acceleration above this counts as a step. */
export const THRESHOLD = 1.0;
export const START_STEPS = 4812;

export type Jolt = { t: number; amp: number; width: number; kind: "step" | "bump" };

const walk = (from: number, to: number, every = 0.5): Jolt[] => {
  const out: Jolt[] = [];
  for (let t = from; t < to; t += every) out.push({ t, amp: 1.35, width: 0.22, kind: "step" });
  return out;
};

const BUMPY_TIMES = [23.2, 23.65, 24.1, 24.5, 24.9, 25.25, 25.6, 25.9, 26.2, 26.45, 26.7, 26.9];

/** Every jolt in the story (the hook's and loop tail's walking steps are added by joltsAt). */
export const JOLTS: Jolt[] = [
  { t: T.step1, amp: 1.4, width: 1.4, kind: "step" },
  { t: T.step2, amp: 1.4, width: 1.4, kind: "step" },
  ...walk(14.25, T.auto),
  // Ordinary road: random bumps, mostly under the threshold.
  { t: 19.5, amp: 0.6, width: 0.18, kind: "bump" },
  { t: 20.3, amp: 1.25, width: 0.18, kind: "bump" },
  { t: 21.4, amp: 0.7, width: 0.18, kind: "bump" },
  { t: 22.2, amp: 1.2, width: 0.18, kind: "bump" },
  // Potholes: a steady rhythm of big bumps — the phone thinks you're walking.
  ...BUMPY_TIMES.map((t) => ({ t, amp: 1.3, width: 0.18, kind: "bump" as const })),
];

export const HOOK_JOLTS: Jolt[] = walk(0.25, T.slowing);

export const isHook = (t: number) => t < T.slowing || t >= T.loop;
export const hookTime = (t: number) => (t >= T.loop ? t - T.loop : t);

/** Simulation time: everything holds still during the freeze. */
export const simTime = (t: number) => (t >= T.freeze && t < T.slam ? T.freeze : t);

/** Jolts relevant at time t, in absolute times (hook jolts shifted for the loop tail). */
export const joltsAt = (t: number): Jolt[] => (isHook(t) ? HOOK_JOLTS.map((j) => ({ ...j, t: j.t + (t >= T.loop ? T.loop : 0) })) : JOLTS);

/** Peak time of a jolt. */
export const peakOf = (j: Jolt) => j.t + j.width / 2;
export const counts = (j: Jolt) => j.amp >= THRESHOLD;

/** Acceleration magnitude signal (what the chip measures), minus gravity. */
export const accelAt = (t: number): number => {
  let a = 0;
  for (const j of joltsAt(t)) {
    const u = (t - j.t) / j.width;
    if (u >= 0 && u <= 1) a += j.amp * Math.sin(Math.PI * u);
    else if (u > 1 && u < 1.6) a -= j.amp * 0.25 * Math.sin((Math.PI * (u - 1)) / 0.6);
  }
  // Engine vibration while in the auto.
  if (t >= T.auto && t < T.freeze) a += 0.12 * Math.sin(t * 70) * Math.sin(t * 9.3);
  return a;
};

/** Steps counted so far (the HUD counter). The hook/loop shows the walking count. */
export const stepsAt = (t: number): number => {
  const st = simTime(t);
  if (isHook(t)) return START_STEPS + HOOK_JOLTS.filter((j) => peakOf(j) <= hookTime(t)).length;
  return START_STEPS + HOOK_JOLTS.length + JOLTS.filter((j) => counts(j) && peakOf(j) <= st).length;
};

/** Steps added during the auto ride (for the payoff chip). */
export const RIDE_STEPS = JOLTS.filter((j) => j.kind === "bump" && counts(j)).length;

/**
 * Proof-mass displacement relative to the frame, in "units" (slow-mo chip views): a damped
 * oscillation after each slow step. The frame jolts first; the mass lags, overshoots, settles.
 */
export const massAt = (t: number): number => {
  let d = 0;
  for (const ts of [T.step1, T.step2]) {
    const u = t - ts;
    if (u > 0) d += -Math.exp(-u / 1.1) * Math.sin(2 * Math.PI * 1.1 * u);
  }
  return d;
};

/** Frame jolt (the phone moving) at a slow step: quick push up. */
export const frameJoltAt = (t: number): number => {
  let f = 0;
  for (const ts of [T.step1, T.step2]) {
    const u = (t - ts) / 0.35;
    if (u >= 0 && u <= 1) f += Math.sin(Math.PI * u);
  }
  return f;
};

export type PhaseId = "real" | "slowing" | "slow" | "real2" | "auto" | "freeze" | "payoff" | "loop";
export type Phase = { id: PhaseId; from: number; to: number; label: string; icon: "play" | "pause" | "stop"; flash?: string };
export const FLASH_S = 0.7;

export const PHASES: Phase[] = [
  { id: "real", from: 0, to: T.slowing, label: "REAL SPEED", icon: "play" },
  { id: "slowing", from: T.slowing, to: T.slow, label: "SLOWING...", icon: "pause" },
  { id: "slow", from: T.slow, to: T.real, label: "SLOW-MO 1/20", icon: "pause" },
  { id: "real2", from: T.real, to: T.auto, label: "REAL SPEED", icon: "play", flash: "x20 FASTER!" },
  { id: "auto", from: T.auto, to: T.freeze, label: "REAL SPEED", icon: "play" },
  { id: "freeze", from: T.freeze, to: T.slam, label: "FREEZE", icon: "stop" },
  { id: "payoff", from: T.slam, to: T.loop, label: "REAL SPEED", icon: "play" },
  { id: "loop", from: T.loop, to: DURATION_S + 1, label: "REAL SPEED", icon: "play" },
];
export const phaseAt = (t: number): Phase => PHASES.find((p) => t >= p.from && t < p.to) ?? PHASES[PHASES.length - 1];

// ── Captions ──────────────────────────────────────────────────────────────────────────────
export type Caption = { from: number; to: number; badge?: number; lines: string[]; accent?: number; lineDelay?: number[]; big?: boolean };
export const TYPE_CPS = 42;

export const CAPTIONS: Caption[] = [
  { from: 0.15, to: 2.9, lines: ["TUMHARE PHONE MEIN", "EK SPRING HAI"], accent: 1, big: true },
  { from: 3.85, to: 8.85, badge: 1, lines: ["PHONE KO KAISE PATA?", "ANDAR EK CHHOTA WAJAN"], accent: 1, lineDelay: [0, 1.0] },
  { from: 9.15, to: 13.85, badge: 2, lines: ["KITNA CHHOTA?", "BAAL SE PATLA GAP"], accent: 1, lineDelay: [0, 0.9] },
  { from: 14.45, to: 18.85, badge: 3, lines: ["STEP KAISE GINTA?", "HAR JHATKA = 1 PEAK"], accent: 1, lineDelay: [0, 0.9] },
  { from: 19.2, to: 22.85, badge: 4, lines: ["AUTO MEIN KYA HUA?", "TUM TOH BAITHE HO..."], accent: 1, lineDelay: [0, 1.0] },
  { from: 23.15, to: 26.95, lines: ["HAR JHATKA = STEP!"], accent: 0 },
  { from: 27.5, to: T.loop, lines: ["PHONE: WAAH,", "BAHUT CHALE AAJ!"], accent: 1, lineDelay: [0, 0.6] },
];

export const captionCharTimes = (c: Caption): number[] => {
  const out: number[] = [];
  let cursor = c.from;
  c.lines.forEach((line, i) => {
    const start = c.lineDelay?.[i] !== undefined ? c.from + c.lineDelay[i] : cursor;
    for (let k = 0; k < line.length; k++) if (line[k] !== " ") out.push(start + k / TYPE_CPS);
    cursor = start + line.length / TYPE_CPS;
  });
  return out.filter((t) => t < c.to);
};
