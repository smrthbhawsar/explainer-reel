/**
 * Soundtrack for the phone-spring sim (MEMS accelerometer). `npm run sim-audio -- phone-spring`
 * Footstep thumps, spring "boings", a coin per counted step, auto-rickshaw engine and bumps —
 * all timed from src/reels/phone-spring/timeline.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { bed, chatter, hz, Mix, writeWav } from "./synth.ts";
import { CAPTIONS, captionCharTimes, counts, DURATION_S, HOOK_JOLTS, JOLTS, peakOf, T } from "../../src/reels/phone-spring/timeline.ts";

const mix = new Mix(DURATION_S + 0.5);

// ── Bed ──────────────────────────────────────────────────────────────────────────────────
bed(mix, { from: 0, to: T.slowing, bpm: 150, drums: true, hats: true, bass: true, arp: true });
bed(mix, { from: T.slow, to: T.real, bpm: 76, bass: true, hats: true, level: 0.75 });
bed(mix, { from: T.real + 0.2, to: T.auto, bpm: 132, drums: true, hats: true, bass: true, arp: true, level: 0.9 });
bed(mix, { from: T.auto, to: T.bumpy, bpm: 110, bass: true, hats: true, level: 0.75 });
bed(mix, { from: T.bumpy, to: T.freeze, bpm: 144, drums: true, hats: true, bass: true, arp: true, transpose: 2 });
bed(mix, { from: T.slam + 0.5, to: T.loop, bpm: 120, drums: true, hats: true, bass: true, arp: true, level: 0.85 });
bed(mix, { from: T.loop, to: DURATION_S + 0.5, bpm: 150, drums: true, hats: true, bass: true, arp: true });

// ── Simulation sounds ────────────────────────────────────────────────────────────────────
const thump = (t: number, vol = 0.35) => {
  mix.tone({ t, dur: 0.09, freq: 120, freqEnd: 48, wave: "triangle", vol, decay: 0.05 });
  mix.tone({ t, dur: 0.02, freq: 4000, wave: "noise", vol: vol * 0.3, decay: 0.01 });
};
const coin = (t: number) => {
  mix.tone({ t, dur: 0.06, freq: hz(83), wave: "square", duty: 0.5, vol: 0.12, release: 0.005 });
  mix.tone({ t: t + 0.06, dur: 0.22, freq: hz(88), wave: "square", duty: 0.5, vol: 0.12, decay: 0.1 });
};
const boing = (t: number) => {
  mix.tone({ t, dur: 0.15, freq: 300, freqEnd: 680, wave: "square", duty: 0.25, vol: 0.12, release: 0.01 });
  mix.tone({ t: t + 0.15, dur: 1.4, freq: 680, freqEnd: 260, wave: "square", duty: 0.25, vol: 0.12, decay: 0.5, vib: { depth: 0.09, rate: 6.5 } });
};
const bump = (t: number, amp: number) => {
  mix.tone({ t, dur: 0.14, freq: 110, freqEnd: 40, wave: "triangle", vol: 0.3 * amp, decay: 0.07 });
  mix.tone({ t, dur: 0.12, freq: 3000, wave: "noise", vol: 0.12 * amp, decay: 0.05 });
};

// Walking (hook + loop tail): thump + coin per step.
for (const offset of [0, T.loop])
  for (const j of HOOK_JOLTS) {
    thump(j.t + offset);
    coin(peakOf(j) + offset);
  }
// SLOWING: tape-stop sweep.
mix.tone({ t: T.slowing, dur: 0.6, freq: 700, freqEnd: 50, wave: "saw", vol: 0.1, release: 0.1 });
for (const j of JOLTS) {
  if (j.kind === "step" && j.width > 1) {
    // slow-mo step: heavy thump, the spring boings, coin at the peak
    thump(j.t, 0.5);
    boing(j.t + 0.1);
    coin(peakOf(j));
  } else if (j.kind === "step") {
    thump(j.t);
    coin(peakOf(j));
  } else {
    bump(j.t, j.amp);
    if (counts(j)) coin(peakOf(j));
  }
}
// Auto-rickshaw engine putt-putt.
chatter(mix, { from: T.auto, to: T.freeze, rate: [18, 22], pitch: [75, 75], vol: 0.13, spread: 0.08 });

// ── Accents ──────────────────────────────────────────────────────────────────────────────
// x20 FASTER!
mix.tone({ t: T.real - 0.2, dur: 0.45, freq: 1500, freqEnd: 14000, wave: "noise", vol: 0.2, attack: 0.3, release: 0.12 });
[72, 76, 79, 84].forEach((n, i) => mix.tone({ t: T.real + i * 0.035, dur: 0.05, freq: hz(n), wave: "square", duty: 0.5, vol: 0.12, release: 0.01 }));
// Scene change into the auto: horn beep-beep.
[0, 0.18].forEach((d) => mix.tone({ t: T.auto + d, dur: 0.12, freq: 440, wave: "square", duty: 0.5, vol: 0.1, release: 0.02 }));
// Riser over the potholes, then freeze silence and the slam.
mix.tone({ t: T.bumpy, dur: T.freeze - T.bumpy, freq: 220, freqEnd: 1760, wave: "square", duty: 0.125, vol: 0.02, volEnd: 5, attack: 0.1, release: 0.01 });
mix.silence(T.freeze, T.slam - 0.01);
mix.tone({ t: T.slam, dur: 0.6, freq: 130, freqEnd: 28, wave: "triangle", vol: 1.0, decay: 0.25 });
mix.tone({ t: T.slam, dur: 0.5, freq: 6000, freqEnd: 1200, wave: "noise", vol: 0.4, decay: 0.15 });
// Victory fanfare (the phone is very proud of you).
[72, 76, 79, 84].forEach((n, i) => mix.tone({ t: T.slam + 0.1 + i * 0.11, dur: 0.1, freq: hz(n), wave: "square", duty: 0.5, vol: 0.13, release: 0.02 }));
mix.tone({ t: T.slam + 0.55, dur: 0.6, freq: hz(84), wave: "square", duty: 0.5, vol: 0.13, decay: 0.4, vib: { depth: 0.02, rate: 7 } });
// Typewriter ticks.
for (const c of CAPTIONS) for (const t of captionCharTimes(c)) mix.tone({ t, dur: 0.008, freq: 2600, wave: "square", duty: 0.5, vol: 0.035, release: 0.003 });

// ── Write ────────────────────────────────────────────────────────────────────────────────
const dir = "public/phone-spring";
mkdirSync(dir, { recursive: true });
const raw = `${dir}/soundtrack.raw.wav`;
writeWav(raw, mix.master(0.9));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-t", String(DURATION_S), "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "44100", "-ac", "2", "-b:a", "192k", `${dir}/soundtrack.mp3`]);
console.log(`wrote ${dir}/soundtrack.mp3 (${DURATION_S}s)`);
