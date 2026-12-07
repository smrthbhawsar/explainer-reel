/**
 * Tiny dependency-free chiptune synth for sim reels (NES-style voices).
 *
 *   const mix = new Mix(30);                       // 30 s mono buffer
 *   mix.tone({ t: 1, dur: 0.1, freq: 880, wave: "square", duty: 0.25, vol: 0.2 });
 *   mix.tone({ t: 2, dur: 0.5, freq: 120, freqEnd: 30, wave: "triangle", vol: 0.8 }); // kick-ish
 *   mix.tone({ t: 2, dur: 0.3, freq: 8000, wave: "noise", vol: 0.4 });               // snare/crash
 *   mix.silence(18, 18.35);                        // hard mute window
 *   writeWav("out.wav", mix.master());
 *
 * Runs under `node --experimental-strip-types` (erasable TS only, no enums).
 */
import { writeFileSync } from "node:fs";

export const SR = 44100;

export type Wave = "square" | "triangle" | "saw" | "sine" | "noise";

export type ToneOpts = {
  /** Start time (s). */
  t: number;
  /** Length (s), including release. */
  dur: number;
  /** Start frequency (Hz). For noise: the sample-and-hold rate (higher = hissier). */
  freq: number;
  /** End frequency for a glide (exponential). */
  freqEnd?: number;
  wave: Wave;
  /** Square duty cycle (0.125 / 0.25 / 0.5). */
  duty?: number;
  vol: number;
  /** Seconds. */
  attack?: number;
  release?: number;
  /** Exponential decay time constant (s); omit for a flat sustain. */
  decay?: number;
  /** Volume ramp to this multiplier at the end (for swells / risers). */
  volEnd?: number;
  /** Vibrato depth (fraction of freq) and rate (Hz). */
  vib?: { depth: number; rate: number };
};

// Deterministic noise (same output every run).
let seed = 0x1234567;
const rnd = () => {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return ((seed >>> 0) / 0xffffffff) * 2 - 1;
};

export class Mix {
  readonly buf: Float32Array;
  private mutes: [number, number][] = [];

  constructor(seconds: number) {
    this.buf = new Float32Array(Math.ceil(seconds * SR));
  }

  tone(o: ToneOpts) {
    const start = Math.floor(o.t * SR);
    const n = Math.floor(o.dur * SR);
    const attack = Math.max(1, Math.floor((o.attack ?? 0.002) * SR));
    const release = Math.max(1, Math.floor((o.release ?? 0.01) * SR));
    const f0 = o.freq;
    const f1 = o.freqEnd ?? o.freq;
    const duty = o.duty ?? 0.5;
    let phase = 0;
    let hold = 0;
    let holdPhase = 1;
    for (let i = 0; i < n; i++) {
      const idx = start + i;
      if (idx < 0 || idx >= this.buf.length) continue;
      const u = i / n;
      let f = f0 === f1 ? f0 : f0 * Math.pow(f1 / f0, u);
      if (o.vib) f *= 1 + o.vib.depth * Math.sin((2 * Math.PI * o.vib.rate * i) / SR);
      phase += f / SR;
      phase -= Math.floor(phase);
      let s: number;
      switch (o.wave) {
        case "square":
          s = phase < duty ? 1 : -1;
          break;
        case "triangle":
          // 4-bit stepped triangle, like the NES
          s = Math.round((phase < 0.5 ? 4 * phase - 1 : 3 - 4 * phase) * 7.5) / 7.5;
          break;
        case "saw":
          s = 2 * phase - 1;
          break;
        case "sine":
          s = Math.sin(2 * Math.PI * phase);
          break;
        case "noise":
          holdPhase += f / SR;
          if (holdPhase >= 1) {
            holdPhase -= Math.floor(holdPhase);
            hold = rnd();
          }
          s = hold;
          break;
      }
      let env = 1;
      if (i < attack) env = i / attack;
      if (i > n - release) env *= Math.max(0, (n - i) / release);
      if (o.decay) env *= Math.exp(-i / SR / o.decay);
      if (o.volEnd !== undefined) env *= 1 + (o.volEnd - 1) * u;
      this.buf[idx] += s * o.vol * env;
    }
  }

  /** Hard-mute everything between a and b (seconds), with 3 ms edges. Applied in master(). */
  silence(a: number, b: number) {
    this.mutes.push([a, b]);
  }

  /** Apply mutes, gain and a soft clip. Returns the final mono buffer. */
  master(gain = 1): Float32Array {
    const out = new Float32Array(this.buf.length);
    const edge = Math.floor(0.003 * SR);
    for (let i = 0; i < out.length; i++) {
      let g = gain;
      for (const [a, b] of this.mutes) {
        const ia = Math.floor(a * SR);
        const ib = Math.floor(b * SR);
        if (i >= ia - edge && i <= ib + edge) {
          const d = Math.min(i - (ia - edge), ib + edge - i);
          g *= i >= ia && i <= ib ? 0 : Math.max(0, 1 - d / edge);
        }
      }
      out[i] = Math.tanh(this.buf[i] * g);
    }
    return out;
  }
}

export const writeWav = (path: string, data: Float32Array, sr = SR) => {
  const bytes = 44 + data.length * 2;
  const b = Buffer.alloc(bytes);
  b.write("RIFF", 0);
  b.writeUInt32LE(bytes - 8, 4);
  b.write("WAVE", 8);
  b.write("fmt ", 12);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); // PCM
  b.writeUInt16LE(1, 22); // mono
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) {
    const v = Math.max(-1, Math.min(1, data[i]));
    b.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, b);
};

// ── Music helpers ─────────────────────────────────────────────────────────────────────────

/** MIDI note -> Hz. */
export const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export type Chord = { root: number; tones: number[] };

/** A minor loop i–VI–III–VII (Am F C G), as MIDI notes. */
export const AM_LOOP: Chord[] = [
  { root: 45, tones: [57, 60, 64] }, // Am
  { root: 41, tones: [53, 57, 60] }, // F
  { root: 48, tones: [55, 60, 64] }, // C
  { root: 43, tones: [55, 59, 62] }, // G
];

export type BedOpts = {
  from: number;
  to: number;
  bpm: number;
  /** Which layers to play. */
  drums?: boolean;
  hats?: boolean;
  bass?: boolean;
  arp?: boolean;
  /** Level multiplier for the whole bed. */
  level?: number;
  /** Semitone shift (e.g. +2 to lift the energy). */
  transpose?: number;
};

/** Lay a 16th-note chiptune bed between `from` and `to` (one chord per bar). */
export const bed = (mix: Mix, o: BedOpts) => {
  const step = 60 / o.bpm / 4;
  const lv = o.level ?? 1;
  const tr = o.transpose ?? 0;
  for (let i = 0; ; i++) {
    const t = o.from + i * step;
    if (t >= o.to - 0.001) break;
    const chord = AM_LOOP[Math.floor(i / 16) % AM_LOOP.length];
    const s = i % 16;
    const left = o.to - t;
    if (o.drums) {
      if (s === 0 || s === 8 || s === 10)
        mix.tone({ t, dur: Math.min(0.14, left), freq: 160, freqEnd: 42, wave: "triangle", vol: 0.55 * lv, decay: 0.06 });
      if (s === 4 || s === 12)
        mix.tone({ t, dur: Math.min(0.12, left), freq: 6000, wave: "noise", vol: 0.22 * lv, decay: 0.04 });
    }
    if (o.hats && s % 2 === 0)
      mix.tone({ t, dur: Math.min(0.025, left), freq: 16000, wave: "noise", vol: 0.07 * lv, decay: 0.01 });
    if (o.bass && s % 2 === 0) {
      const note = chord.root + tr + (s % 4 === 2 ? 12 : 0);
      mix.tone({ t, dur: Math.min(step * 1.8, left), freq: hz(note), wave: "triangle", vol: 0.3 * lv, release: 0.02 });
    }
    if (o.arp) {
      const tone = chord.tones[s % 3] + tr + (s % 6 >= 3 ? 12 : 0);
      mix.tone({ t, dur: Math.min(step * 0.85, left), freq: hz(tone), wave: "square", duty: 0.25, vol: 0.075 * lv, decay: 0.08 });
    }
  }
};

/**
 * Data "chatter": many tiny blips at a changing rate and random pitch — the sound of a machine
 * trying codes. Rate/pitch ramp linearly from start to end values.
 */
export const chatter = (
  mix: Mix,
  o: { from: number; to: number; rate: [number, number]; pitch: [number, number]; vol: number; spread?: number },
) => {
  let t = o.from;
  while (t < o.to) {
    const u = (t - o.from) / Math.max(0.001, o.to - o.from);
    const rate = o.rate[0] + (o.rate[1] - o.rate[0]) * u;
    const base = o.pitch[0] + (o.pitch[1] - o.pitch[0]) * u;
    const f = base * (1 + (o.spread ?? 0.35) * rnd());
    const len = Math.min(0.03, 0.8 / rate, o.to - t);
    mix.tone({ t, dur: len, freq: f, wave: "square", duty: 0.25, vol: o.vol, release: 0.004 });
    t += 1 / rate;
  }
};
