/**
 * Soundtrack for the OTP-crack sim reel: music bed + simulation sounds + accents, all generated
 * from src/reels/otp-crack/timeline.ts so they land on the visuals.
 *
 *   npm run sim-audio -- otp-crack
 *   -> public/otp-crack/soundtrack.raw.wav, then loudness-normalised to soundtrack.mp3 (-14 LUFS)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { bed, chatter, hz, Mix, writeWav } from "./synth.ts";
import {
  CAPTIONS,
  captionCharTimes,
  DURATION_S,
  READ_STEP,
  REAL_OTP,
  RING_BURSTS,
  SLOW_GUESS_TIMES,
  T,
  WRONG_DELAY,
  WRONG_LEN,
} from "../../src/reels/otp-crack/timeline.ts";

const mix = new Mix(DURATION_S + 0.5);

// ── Music bed (tempo follows the time dial) ──────────────────────────────────────────────
// Hook: full energy.
bed(mix, { from: 0, to: T.slowStart, bpm: 150, drums: true, hats: true, bass: true, arp: true });
// Slow-mo: half-time, sparse, low.
bed(mix, { from: T.firstGuess, to: T.x1000, bpm: 76, bass: true, hats: true, level: 0.75 });
// x1000: picks back up.
bed(mix, { from: T.x1000 + 0.2, to: T.x100k, bpm: 128, drums: true, hats: true, bass: true, arp: true, level: 0.85 });
// x1,00,000: fastest, lifted a tone.
bed(mix, { from: T.x100k + 0.2, to: T.freeze, bpm: 168, drums: true, hats: true, bass: true, arp: true, transpose: 2 });
// Locked: dark, slow pulse under the expiry ticks.
bed(mix, { from: T.lockSlam + 0.6, to: T.call, bpm: 70, bass: true, level: 0.7, transpose: -12 });
mix.tone({ t: T.lockSlam + 0.3, dur: T.call - T.lockSlam - 0.3, freq: 55, wave: "triangle", vol: 0.12, attack: 0.4, release: 0.3 });
// Scam call: tense minimal groove until the debit.
bed(mix, { from: T.call + 0.3, to: T.debit, bpm: 112, bass: true, hats: true, level: 0.8 });
bed(mix, { from: T.payoff, to: T.debit, bpm: 112, drums: true, arp: true, level: 0.8 });
// Loop tail = the hook again, so the replay is seamless.
bed(mix, { from: T.loop, to: DURATION_S + 0.5, bpm: 150, drums: true, hats: true, bass: true, arp: true });

// ── Simulation sounds ────────────────────────────────────────────────────────────────────
// Hook: a machine blasting through codes.
chatter(mix, { from: 0, to: T.slowStart, rate: [70, 70], pitch: [1100, 1100], vol: 0.09 });
// SLOWING…: chatter decelerates and drops in pitch, plus a tape-stop sweep.
chatter(mix, { from: T.slowStart, to: T.firstGuess, rate: [60, 4], pitch: [1100, 420], vol: 0.09, spread: 0.15 });
mix.tone({ t: T.slowStart, dur: 0.6, freq: 700, freqEnd: 50, wave: "saw", vol: 0.1, release: 0.1 });
// Slow-mo: one clear key blip per guess, then a low "wrong" buzz with the WRONG flash.
for (const g of SLOW_GUESS_TIMES) {
  mix.tone({ t: g, dur: 0.07, freq: 1319, wave: "square", duty: 0.25, vol: 0.2, decay: 0.05 });
  mix.tone({ t: g + 0.035, dur: 0.05, freq: 1760, wave: "square", duty: 0.25, vol: 0.12, decay: 0.04 });
  mix.tone({ t: g + WRONG_DELAY, dur: WRONG_LEN * 0.5, freq: 147, wave: "square", duty: 0.5, vol: 0.1, release: 0.03 });
}
// x1000: blips speed up until they start to merge.
chatter(mix, { from: T.x1000 + 0.15, to: T.x100k, rate: [12, 40], pitch: [900, 1500], vol: 0.1, spread: 0.2 });
// x1,00,000: a dense buzz that climbs.
chatter(mix, { from: T.x100k + 0.15, to: T.freeze, rate: [60, 110], pitch: [1000, 1900], vol: 0.09 });
// Loop tail chatter (matches the hook).
chatter(mix, { from: T.loop, to: DURATION_S + 0.5, rate: [70, 70], pitch: [1100, 1100], vol: 0.09 });

// ── Accents ──────────────────────────────────────────────────────────────────────────────
// "xN FASTER!": rising whoosh + quick power-up arpeggio.
for (const t of [T.x1000, T.x100k]) {
  mix.tone({ t: t - 0.2, dur: 0.45, freq: 1500, freqEnd: 14000, wave: "noise", vol: 0.2, attack: 0.3, release: 0.12 });
  [72, 76, 79, 84].forEach((n, i) =>
    mix.tone({ t: t + i * 0.035, dur: 0.05, freq: hz(n), wave: "square", duty: 0.5, vol: 0.12, release: 0.01 }),
  );
}
// Riser into the freeze.
mix.tone({ t: T.x100k + 0.3, dur: T.freeze - T.x100k - 0.3, freq: 220, freqEnd: 1760, wave: "square", duty: 0.125, vol: 0.02, volEnd: 5, attack: 0.1, release: 0.01 });
mix.tone({ t: T.x100k + 0.3, dur: T.freeze - T.x100k - 0.3, freq: 2000, freqEnd: 16000, wave: "noise", vol: 0.015, volEnd: 5, release: 0.01 });
// FREEZE: dead silence, then the LOCK slam.
mix.silence(T.freeze, T.lockSlam - 0.01);
mix.tone({ t: T.lockSlam, dur: 0.6, freq: 130, freqEnd: 28, wave: "triangle", vol: 1.0, decay: 0.25 });
mix.tone({ t: T.lockSlam, dur: 0.5, freq: 5000, freqEnd: 900, wave: "noise", vol: 0.5, decay: 0.15 });
mix.tone({ t: T.lockSlam, dur: 0.55, freq: 110, wave: "square", duty: 0.5, vol: 0.12, decay: 0.3 });
mix.tone({ t: T.lockSlam, dur: 0.55, freq: 117, wave: "square", duty: 0.5, vol: 0.12, decay: 0.3 });
// Expiry countdown: tick-tock.
for (let t = T.expiry, k = 0; t < T.call - 0.15; t += 0.25, k++)
  mix.tone({ t, dur: 0.02, freq: k % 2 ? 1500 : 2100, wave: "square", duty: 0.25, vol: 0.13, release: 0.005 });
// Ringing phone.
for (const [a, b] of RING_BURSTS)
  for (let t = a, k = 0; t < b; t += 0.04, k++)
    mix.tone({ t, dur: 0.04, freq: k % 2 ? 1250 : 1560, wave: "square", duty: 0.25, vol: 0.1, attack: 0.001, release: 0.002 });
// "SIR, OTP BATA DIJIYE" bubble pop.
mix.tone({ t: T.askBubble, dur: 0.08, freq: 420, freqEnd: 980, wave: "square", duty: 0.5, vol: 0.16, release: 0.02 });
// Victim reads the OTP: one keypad beep per digit (pitch from the digit).
REAL_OTP.split("").forEach((d, i) =>
  mix.tone({ t: T.readOut + i * READ_STEP, dur: 0.09, freq: hz(76 + Number(d)), wave: "square", duty: 0.5, vol: 0.14, decay: 0.06 }),
);
// Payoff hit.
mix.tone({ t: T.payoff, dur: 0.5, freq: 140, freqEnd: 35, wave: "triangle", vol: 0.8, decay: 0.2 });
mix.tone({ t: T.payoff, dur: 0.7, freq: 9000, wave: "noise", vol: 0.25, decay: 0.25 });
// Debit: sad descending jingle.
[76, 74, 72, 71, 64].forEach((n, i) =>
  mix.tone({ t: T.debit + i * 0.13, dur: i === 4 ? 0.5 : 0.12, freq: hz(n), wave: "square", duty: 0.5, vol: 0.14, release: 0.03, vib: i === 4 ? { depth: 0.02, rate: 7 } : undefined }),
);
mix.tone({ t: T.debit + 0.52, dur: 0.38, freq: 82, wave: "triangle", vol: 0.35, release: 0.08 });
// Typewriter ticks for every caption character (very quiet).
for (const c of CAPTIONS)
  for (const t of captionCharTimes(c))
    mix.tone({ t, dur: 0.008, freq: 2600, wave: "square", duty: 0.5, vol: 0.035, release: 0.003 });

// ── Write ────────────────────────────────────────────────────────────────────────────────
const dir = "public/otp-crack";
mkdirSync(dir, { recursive: true });
const raw = `${dir}/soundtrack.raw.wav`;
writeWav(raw, mix.master(0.9));
execFileSync("ffmpeg", [
  "-v", "error", "-y", "-i", raw,
  "-t", String(DURATION_S),
  "-af", "loudnorm=I=-14:TP=-1.0:LRA=11",
  "-ar", "44100", "-ac", "2", "-b:a", "192k",
  `${dir}/soundtrack.mp3`,
]);
console.log(`wrote ${dir}/soundtrack.mp3 (${DURATION_S}s)`);
