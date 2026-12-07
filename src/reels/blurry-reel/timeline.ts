/**
 * "Reel pehle dhundhli kyun?" — adaptive bitrate streaming sim reel. Single source of timing for
 * the video (src/reels/BlurryReel.tsx) and the soundtrack (scripts/chiptune/blurry-reel-score.ts,
 * `npm run sim-audio -- blurry-reel`). Import-free, erasable TS only. Times in seconds.
 *
 * Numbers (typical H.264 bitrates; illustrative, not Instagram's exact settings):
 *   1080p ≈ 4 Mbps, 720p ≈ 2, 480p ≈ 1, 240p ≈ 0.4. A 2-second chunk = bitrate × 2 / 8:
 *   1080p 1 MB, 720p 500 KB, 480p 250 KB, 240p 100 KB.
 *   On a 2 Mbps line: 240p chunk 0.8 Mb / 2 = 0.4 s; 1080p chunk 8 Mb / 2 = 4 s (for 2 s of video).
 */

export const FPS = 30;
export const DURATION_S = 31;
export const DURATION = Math.round(DURATION_S * FPS);

export const T = {
  rewind: 3.0,
  slow: 3.6,
  rows: 4.2, // shelf rows light up, one per second
  cols: 9.6, // chunk columns appear, one per COL_STEP
  race: 14.5, // 240p vs 1080p download race
  firstChunk: 15.4, // 240p wins: first frame on screen
  x2: 19.0,
  measure: 19.1, // player reads the network speed
  x5: 21.0, // back to real speed
  lift: 23.8, // network drops
  liftEnd: 25.8,
  meta: 27.0,
  loop: 30.6,
} as const;

export const QUALITIES = [240, 480, 720, 1080] as const;
export const CHUNK_SIZE: Record<number, string> = { 240: "100 KB", 480: "250 KB", 720: "500 KB", 1080: "1 MB" };
export const ROW_TIMES = QUALITIES.map((_, i) => T.rows + i);
export const NUM_CHUNKS = 8;
export const COL_STEP = 0.45;
export const COL_TIMES = Array.from({ length: NUM_CHUNKS }, (_, i) => T.cols + i * COL_STEP);

/** The race: 240p lane fills in 0.9 s of screen time; 1080p lane is 10x slower (4 s vs 0.4 s). */
export const RACE_FAST = T.firstChunk - T.race;
export const RACE_SLOW = RACE_FAST * 10;

export type Chunk = { q: number; from: number; land: number };

/** The story's chunk downloads (shelf column i = chunk i). */
export const CHUNKS: Chunk[] = [
  { q: 240, from: T.race, land: T.firstChunk },
  { q: 480, from: 19.15, land: 19.6 },
  { q: 720, from: 20.15, land: 20.6 },
  { q: 1080, from: 21.15, land: 21.6 },
  { q: 1080, from: 22.15, land: 22.6 },
  { q: 240, from: 24.1, land: 24.6 }, // in the lift: drop quality instead of buffering
  { q: 720, from: 25.85, land: 26.3 },
  { q: 1080, from: 26.4, land: 26.8 },
];

/** Hook (and loop tail): a fast staircase 240 → 480 → 1080. Times relative to the hook start. */
export const HOOK_CHUNKS: Chunk[] = [
  { q: 240, from: 0, land: 0.2 },
  { q: 480, from: 0.45, land: 0.8 },
  { q: 1080, from: 1.05, land: 1.4 },
  { q: 1080, from: 1.65, land: 2.0 },
  { q: 1080, from: 2.25, land: 2.6 },
];

export const isHook = (t: number) => t < T.rewind || t >= T.loop;
/** Time inside the hook loop (the loop tail replays the hook from 0). */
export const hookTime = (t: number) => (t >= T.loop ? t - T.loop : t);

/** Chunks visible on the shelf at time t, with their column index. */
export const chunksAt = (t: number): { chunk: Chunk; col: number }[] => {
  if (isHook(t)) {
    const h = hookTime(t);
    return HOOK_CHUNKS.filter((c) => c.from <= h).map((c, i) => ({ chunk: c, col: i }));
  }
  return CHUNKS.filter((c) => c.from <= t).map((c, i) => ({ chunk: c, col: i }));
};

/** Quality currently playing on the phone (0 = nothing yet). */
export const qualityAt = (t: number): number => {
  if (isHook(t)) {
    const h = hookTime(t);
    let q = 0;
    for (const c of HOOK_CHUNKS) if (c.land <= h) q = c.q;
    return q;
  }
  let q = 0;
  for (const c of CHUNKS) if (c.land <= t) q = c.q;
  return q;
};

/** Network strength 0..1 (rate meter + the phone's signal bars). */
export const netAt = (t: number): number => {
  if (isHook(t)) return 0.9;
  if (t >= T.lift && t < T.liftEnd) return 0.12;
  return 0.75;
};

export type PhaseId = "real" | "rewind" | "slow" | "x2" | "x5" | "loop";
export type Phase = { id: PhaseId; from: number; to: number; label: string; icon: "play" | "pause" | "stop"; flash?: string };
export const FLASH_S = 0.7;

export const PHASES: Phase[] = [
  { id: "real", from: 0, to: T.rewind, label: "REAL SPEED", icon: "play" },
  { id: "rewind", from: T.rewind, to: T.slow, label: "REWIND...", icon: "pause" },
  { id: "slow", from: T.slow, to: T.x2, label: "SLOW-MO 1/10", icon: "pause" },
  { id: "x2", from: T.x2, to: T.x5, label: "SLOW-MO 1/5", icon: "pause", flash: "x2 FASTER!" },
  { id: "x5", from: T.x5, to: T.loop, label: "REAL SPEED", icon: "play", flash: "x5 FASTER!" },
  { id: "loop", from: T.loop, to: DURATION_S + 1, label: "REAL SPEED", icon: "play" },
];

export const phaseAt = (t: number): Phase => PHASES.find((p) => t >= p.from && t < p.to) ?? PHASES[PHASES.length - 1];

// ── Captions ──────────────────────────────────────────────────────────────────────────────
export type Caption = { from: number; to: number; badge?: number; lines: string[]; accent?: number; lineDelay?: number[]; big?: boolean };
export const TYPE_CPS = 42;

export const CAPTIONS: Caption[] = [
  { from: 0.15, to: 2.9, lines: ["REEL PEHLE DHUNDHLI", "PHIR SHARP. KYUN?"], accent: 1, big: true },
  { from: 3.85, to: 8.85, badge: 1, lines: ["EK REEL, KITNI COPY?", "HAR QUALITY KI ALAG"], accent: 1, lineDelay: [0, 1.0] },
  { from: 9.15, to: 13.85, badge: 2, lines: ["POORI REEL NAHI AATI", "CHHOTE TUKDE AATE HAIN"], accent: 1, lineDelay: [0, 1.0] },
  { from: 14.15, to: 18.85, badge: 3, lines: ["PEHLA TUKDA DHUNDHLA?", "TAAKI TURANT CHALE"], accent: 1, lineDelay: [0, 1.4] },
  { from: 19.45, to: 22.85, badge: 4, lines: ["PHIR SHARP KAISE?", "SPEED NAAPI, UPGRADE!"], accent: 1, lineDelay: [0, 0.9] },
  { from: 23.15, to: 26.85, lines: ["NETWORK GAYA?", "BUFFERING NAHI, BLUR"], accent: 1, lineDelay: [0, 1.0] },
  { from: 27.15, to: T.loop, lines: ["YE REEL BHI", "ABHI YAHI KAR RAHI HAI"], accent: 1, lineDelay: [0, 0.8] },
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
