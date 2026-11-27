/**
 * OTP-crack sim reel: the single source of truth for timing.
 *
 * Read by BOTH the video (src/reels/OtpCrackReel.tsx) and the chiptune generator
 * (scripts/chiptune/otp-crack-score.ts, run with `npm run sim-audio -- otp-crack`), so every blip,
 * whoosh and impact lands exactly on its visual. Keep this file import-free and use only
 * erasable TypeScript (no enums / namespaces) so Node can strip the types.
 *
 * All times are in SECONDS. Convert with `sec(t)` for frames.
 */

export const FPS = 30;
export const DURATION_S = 29.5;
export const DURATION = Math.round(DURATION_S * FPS);
export const sec = (t: number) => Math.round(t * FPS);

/** The OTP the victim finally reads out (also the code on the hook screen at rest). */
export const REAL_OTP = "482917";

// ── Story beats (seconds) ─────────────────────────────────────────────────────────────────
export const T = {
  slowStart: 3.0, // REAL SPEED -> SLOWING...
  firstGuess: 3.6, // slow-mo settles: 1 guess / sec
  x1000: 11.0, // x1000 FASTER!
  x100k: 15.0, // x100 FASTER!
  freeze: 18.0, // everything stops (silence)
  lockSlam: 18.35, // LOCK stamp + impact
  expiry: 21.1, // OTP expiry countdown
  call: 23.5, // incoming scam call
  ringEnd: 25.6,
  askBubble: 24.9, // "SIR, OTP BATA DIJIYE"
  readOut: 26.0, // victim reads the digits, one per READ_STEP
  payoff: 27.4, // "TUM KHUD BATATE HO" types
  debit: 28.2, // money gone
  loop: 29.1, // snap back to the hook frame
} as const;

export const READ_STEP = 0.2;

/** Phone rings (shake + ring tone) as [start, end] bursts. */
export const RING_BURSTS: [number, number][] = [
  [23.8, 24.2],
  [24.4, 24.8],
  [25.0, 25.4],
];

/** Each slow-mo guess shows "WRONG" (and a low buzz) this long after the guess, for WRONG_LEN. */
export const WRONG_DELAY = 0.25;
export const WRONG_LEN = 0.4;

export type PhaseId = "real" | "slowing" | "slow" | "x1000" | "x100k" | "locked" | "call" | "loop";

export type Phase = {
  id: PhaseId;
  from: number;
  to: number;
  /** Guesses per second shown on the rate meter (0 = stopped). */
  rate: number;
  /** HUD speed label. */
  label: string;
  icon: "play" | "pause" | "stop";
  /** Red flash label shown for the first FLASH_S of the phase. */
  flash?: string;
};

export const FLASH_S = 0.7;

export const PHASES: Phase[] = [
  { id: "real", from: 0, to: T.slowStart, rate: 100000, label: "REAL SPEED", icon: "play" },
  { id: "slowing", from: T.slowStart, to: T.firstGuess, rate: 300, label: "SLOWING...", icon: "pause" },
  { id: "slow", from: T.firstGuess, to: T.x1000, rate: 1, label: "1 GUESS/SEC", icon: "pause" },
  { id: "x1000", from: T.x1000, to: T.x100k, rate: 1000, label: "1000/SEC", icon: "pause", flash: "x1000 FASTER!" },
  { id: "x100k", from: T.x100k, to: T.freeze, rate: 100000, label: "1 LAKH/SEC", icon: "play", flash: "x100 FASTER!" },
  { id: "locked", from: T.freeze, to: T.call, rate: 0, label: "BLOCKED", icon: "stop" },
  { id: "call", from: T.call, to: T.loop, rate: 0, label: "REAL SPEED", icon: "play" },
  { id: "loop", from: T.loop, to: DURATION_S + 1, rate: 100000, label: "REAL SPEED", icon: "play" },
];

export const phaseAt = (t: number): Phase =>
  PHASES.find((p) => t >= p.from && t < p.to) ?? PHASES[PHASES.length - 1];

// ── Brute-force maths (the numbers on screen are real) ────────────────────────────────────
// 10,00,000 codes. 1/sec -> 11.6 days, 1000/sec -> 16.7 min, 1 lakh/sec -> 10 s.
export const TOTAL_CODES = 1_000_000;
const SLOW_GUESSES = Math.floor(T.x1000 - T.firstGuess) + 1; // 8 (at 3.6, 4.6 … 10.6)
const AT_X100K = SLOW_GUESSES + (T.x100k - T.x1000) * 1000; // 4008

/** Guesses tried so far in the "no limit" theory run (0 before the first slow-mo guess). */
export const guessesAt = (t: number): number => {
  if (t < T.firstGuess) return 0;
  if (t < T.x1000) return Math.min(SLOW_GUESSES, 1 + Math.floor(t - T.firstGuess));
  if (t < T.x100k) return Math.floor(SLOW_GUESSES + (t - T.x1000) * 1000);
  const end = Math.min(t, T.freeze);
  return Math.floor(AT_X100K + (end - T.x100k) * 100000);
};

/** Times of the individual slow-mo guesses (each gets a blip). */
export const SLOW_GUESS_TIMES: number[] = Array.from(
  { length: SLOW_GUESSES },
  (_, i) => T.firstGuess + i,
);

/** In the real-bank replay only 3 attempts happen before the lock. */
export const MAX_ATTEMPTS = 3;

// ── Captions (typewriter chips, top band) ─────────────────────────────────────────────────
export type Caption = {
  from: number;
  to: number;
  /** Numbered "level" badge (the questions). */
  badge?: number;
  lines: string[];
  /** Index of the line drawn in the accent colour. */
  accent?: number;
  /** Seconds after `from` at which line N starts typing (default: right after the previous). */
  lineDelay?: number[];
  big?: boolean;
};

export const TYPE_CPS = 42; // characters per second

export const CAPTIONS: Caption[] = [
  { from: 0.15, to: 2.9, lines: ["TUMHARA OTP", "CRACK HO SAKTA HAI?"], accent: 1, big: true },
  { from: 3.25, to: 6.85, badge: 1, lines: ["KITNE CODES?", "10,00,000"], accent: 1, lineDelay: [0, 0.9] },
  { from: 7.15, to: 10.85, badge: 2, lines: ["KITNA TIME?", "INSAAN: 11 DIN"], accent: 1, lineDelay: [0, 0.9] },
  { from: T.x1000 + 0.45, to: T.x100k - 0.15, lines: ["COMPUTER:", "17 MINUTE"], accent: 1 },
  { from: T.x100k + 0.45, to: T.freeze - 0.05, lines: ["FAST PC:", "10 SECOND!"], accent: 1 },
  { from: T.lockSlam + 0.25, to: T.expiry - 0.2, badge: 3, lines: ["TOH ROKTA KAUN?", "3 GALAT TRY = LOCK"], accent: 1, lineDelay: [0, 0.8] },
  { from: T.expiry, to: T.call - 0.2, lines: ["AUR OTP", "KUCH MINUTE MEIN EXPIRE"], accent: 1 },
  {
    from: T.call + 0.5,
    to: T.loop,
    badge: 4,
    lines: ["PHIR HACK KAISE?", "TUM KHUD BATATE HO"],
    accent: 1,
    lineDelay: [0, T.payoff - (T.call + 0.5)],
  },
];

/** Start time (s) of each typed character, for the typewriter ticks in the audio. */
export const captionCharTimes = (c: Caption): number[] => {
  const out: number[] = [];
  let cursor = c.from;
  c.lines.forEach((line, i) => {
    const start = c.lineDelay?.[i] !== undefined ? c.from + c.lineDelay[i] : cursor;
    for (let k = 0; k < line.length; k++) {
      if (line[k] !== " ") out.push(start + k / TYPE_CPS);
    }
    cursor = start + line.length / TYPE_CPS;
  });
  return out.filter((t) => t < c.to);
};
