import { Easing, interpolate, spring } from "remotion";
import { FPS } from "./tokens";

/** cues.json written by the skill's cue_align.py */
export type CueFile = {
  fps: number;
  duration: number;
  frames: number;
  cues: Record<string, { t: number; frame: number }>;
  beats: Record<string, { t: number; frame: number }>;
};

/** Accessors that fail loudly on a typo'd cue id instead of rendering at frame 0. */
export const cueAccess = (file: CueFile) => ({
  cue: (id: string) => {
    const c = file.cues[id];
    if (!c) throw new Error(`unknown cue "${id}"`);
    return c.frame;
  },
  beat: (id: string) => {
    const b = file.beats[id];
    if (!b) throw new Error(`unknown beat "${id}"`);
    return b.frame;
  },
});

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 over `dur` frames starting at `start`, eased. */
export const ramp = (frame: number, start: number, dur = 10, ease = Easing.out(Easing.cubic)) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: ease });

/** Visible window with fade in/out: returns 0..1. */
export const windowed = (frame: number, start: number, end: number, fadeIn = 8, fadeOut = 6) =>
  Math.min(ramp(frame, start, fadeIn), 1 - ramp(frame, end - fadeOut, fadeOut, Easing.in(Easing.cubic)));

/** Spring pop 0→1 (slight overshoot) starting at `start`. */
export const pop = (frame: number, start: number, damping = 14) =>
  frame < start ? 0 : spring({ frame: frame - start, fps: FPS, config: { damping, stiffness: 180, mass: 0.6 } });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Piecewise-linear keyframes: [[frame, value], ...] */
export const keyframes = (frame: number, kf: [number, number][], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(
    frame,
    kf.map((k) => k[0]),
    kf.map((k) => k[1]),
    { ...clamp, easing: ease },
  );
