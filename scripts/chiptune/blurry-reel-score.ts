/**
 * Soundtrack for the blurry-reel sim (adaptive streaming). `npm run sim-audio -- blurry-reel`
 * Bed + one sound per simulated event (row lights, chunk splits, packets, upgrades, network drop),
 * all timed from src/reels/blurry-reel/timeline.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { bed, chatter, hz, Mix, writeWav } from "./synth.ts";
import {
  CAPTIONS,
  captionCharTimes,
  CHUNKS,
  COL_TIMES,
  DURATION_S,
  HOOK_CHUNKS,
  ROW_TIMES,
  T,
} from "../../src/reels/blurry-reel/timeline.ts";

const mix = new Mix(DURATION_S + 0.5);
const QNOTE: Record<number, number> = { 240: 72, 480: 76, 720: 79, 1080: 84 };

// ── Bed ──────────────────────────────────────────────────────────────────────────────────
bed(mix, { from: 0, to: T.rewind, bpm: 150, drums: true, hats: true, bass: true, arp: true });
bed(mix, { from: T.slow, to: T.x2, bpm: 76, bass: true, hats: true, level: 0.75 });
bed(mix, { from: T.x2 + 0.2, to: T.x5, bpm: 120, drums: true, hats: true, bass: true, arp: true, level: 0.85 });
bed(mix, { from: T.x5 + 0.2, to: T.lift, bpm: 150, drums: true, hats: true, bass: true, arp: true, transpose: 2 });
// In the lift: muffled, bass only, low.
bed(mix, { from: T.lift + 0.35, to: T.liftEnd, bpm: 150, bass: true, level: 0.55, transpose: -12 });
bed(mix, { from: T.liftEnd, to: T.meta, bpm: 150, drums: true, hats: true, bass: true, arp: true, transpose: 2 });
bed(mix, { from: T.meta + 0.4, to: T.loop, bpm: 150, drums: true, hats: true, bass: true, arp: true, level: 0.9 });
bed(mix, { from: T.loop, to: DURATION_S + 0.5, bpm: 150, drums: true, hats: true, bass: true, arp: true });

// ── Simulation sounds ────────────────────────────────────────────────────────────────────
// Packets: a short chatter burst while each chunk downloads; landing = a note by quality.
const download = (from: number, land: number, q: number, slow = false) => {
  chatter(mix, { from, to: land, rate: slow ? [14, 14] : [40, 55], pitch: [900, 1300], vol: 0.07, spread: 0.2 });
  mix.tone({ t: land, dur: 0.12, freq: hz(QNOTE[q]), wave: "square", duty: 0.25, vol: 0.16, decay: 0.08 });
};
for (const offset of [0, T.loop]) for (const c of HOOK_CHUNKS) download(c.from + offset, c.land + offset, c.q);
// REWIND: reversed chatter falling, tape sweep.
chatter(mix, { from: T.rewind, to: T.slow, rate: [60, 6], pitch: [1300, 400], vol: 0.08, spread: 0.1 });
mix.tone({ t: T.rewind, dur: 0.6, freq: 900, freqEnd: 60, wave: "saw", vol: 0.1, release: 0.1 });
// ① Shelf rows light up: rising dings.
ROW_TIMES.forEach((t, i) => {
  mix.tone({ t, dur: 0.18, freq: hz(QNOTE[[240, 480, 720, 1080][i]]), wave: "square", duty: 0.5, vol: 0.15, decay: 0.12 });
  mix.tone({ t: t + 0.06, dur: 0.18, freq: hz(QNOTE[[240, 480, 720, 1080][i]] + 12), wave: "square", duty: 0.25, vol: 0.07, decay: 0.12 });
});
// ② The strip splits into chunks: a click per column.
COL_TIMES.forEach((t, i) => mix.tone({ t, dur: 0.05, freq: hz(67 + i), wave: "square", duty: 0.125, vol: 0.14, decay: 0.03 }));
// ③ The race: fast lane = quick packets + success chime; slow lane = slow ticks + spinner.
chatter(mix, { from: T.race, to: T.firstChunk, rate: [45, 45], pitch: [1300, 1300], vol: 0.07, spread: 0.15 });
[84, 88, 91].forEach((n, i) => mix.tone({ t: T.firstChunk + i * 0.07, dur: 0.12, freq: hz(n), wave: "square", duty: 0.5, vol: 0.13, decay: 0.08 }));
for (let t = T.race; t < T.x2 - 0.2; t += 0.5) mix.tone({ t, dur: 0.04, freq: 520, wave: "square", duty: 0.5, vol: 0.06, decay: 0.03 });
// Story chunks (after the race): packets + landing notes; upgrades get a power-up arpeggio.
CHUNKS.slice(1).forEach((c, i, arr) => {
  download(c.from, c.land, c.q);
  const prev = i === 0 ? CHUNKS[0].q : arr[i - 1].q;
  if (c.q > prev)
    [0, 4, 7, 12].forEach((n, k) =>
      mix.tone({ t: c.land + 0.02 + k * 0.04, dur: 0.05, freq: hz(QNOTE[c.q] + n - 12), wave: "square", duty: 0.5, vol: 0.11, release: 0.01 }),
    );
});
// Measuring the speed: a quick scanning sweep.
mix.tone({ t: T.measure, dur: 0.35, freq: 600, freqEnd: 2400, wave: "square", duty: 0.25, vol: 0.06, release: 0.05 });

// ── Accents ──────────────────────────────────────────────────────────────────────────────
for (const t of [T.x2, T.x5]) {
  mix.tone({ t: t - 0.2, dur: 0.45, freq: 1500, freqEnd: 14000, wave: "noise", vol: 0.2, attack: 0.3, release: 0.12 });
  [72, 76, 79, 84].forEach((n, i) => mix.tone({ t: t + i * 0.035, dur: 0.05, freq: hz(n), wave: "square", duty: 0.5, vol: 0.12, release: 0.01 }));
}
// Network drop: descending sweep, then a beat of silence.
mix.tone({ t: T.lift - 0.05, dur: 0.4, freq: 1400, freqEnd: 90, wave: "square", duty: 0.5, vol: 0.13, release: 0.05 });
mix.silence(T.lift + 0.35, T.lift + 0.6);
// Network back: rising sweep.
mix.tone({ t: T.liftEnd - 0.1, dur: 0.3, freq: 200, freqEnd: 1600, wave: "square", duty: 0.25, vol: 0.1, release: 0.04 });
// Meta payoff hit.
mix.tone({ t: T.meta, dur: 0.5, freq: 140, freqEnd: 35, wave: "triangle", vol: 0.8, decay: 0.2 });
mix.tone({ t: T.meta, dur: 0.6, freq: 9000, wave: "noise", vol: 0.22, decay: 0.22 });
[72, 79, 84, 88].forEach((n, i) => mix.tone({ t: T.meta + 0.05 + i * 0.06, dur: 0.14, freq: hz(n), wave: "square", duty: 0.5, vol: 0.1, decay: 0.1 }));
// Typewriter ticks.
for (const c of CAPTIONS) for (const t of captionCharTimes(c)) mix.tone({ t, dur: 0.008, freq: 2600, wave: "square", duty: 0.5, vol: 0.035, release: 0.003 });

// ── Write ────────────────────────────────────────────────────────────────────────────────
const dir = "public/blurry-reel";
mkdirSync(dir, { recursive: true });
const raw = `${dir}/soundtrack.raw.wav`;
writeWav(raw, mix.master(0.9));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-t", String(DURATION_S), "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "44100", "-ac", "2", "-b:a", "192k", `${dir}/soundtrack.mp3`]);
console.log(`wrote ${dir}/soundtrack.mp3 (${DURATION_S}s)`);
