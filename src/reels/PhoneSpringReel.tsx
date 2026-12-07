/**
 * "Phone ke andar ek spring" — no-voiceover 8-bit sim reel about the MEMS accelerometer and the
 * step counter. Every visual is a pure function of t and ./phone-spring/timeline.ts; the
 * soundtrack is generated from the same file (`npm run sim-audio -- phone-spring`).
 */
import React, { useCallback } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Watermark } from "../kit/Watermark";
import { PixelCaptions } from "../kit/sim/PixelCaption";
import { box, crisp, fill, FONT, PixelBox, PixelCanvas, PX, Scanlines, SimBackground, usePixelFonts } from "../kit/sim/pixel";
import { SpeedHud } from "../kit/sim/SpeedHud";
import {
  accelAt,
  CAPTIONS,
  counts,
  DURATION,
  FLASH_S,
  FPS,
  frameJoltAt,
  isHook,
  joltsAt,
  JOLTS,
  massAt,
  peakOf,
  phaseAt,
  RIDE_STEPS,
  simTime,
  stepsAt,
  T,
  THRESHOLD,
  TYPE_CPS,
} from "./phone-spring/timeline";

export { DURATION };

const SKIN = "#F2C29B";

// ── drawing helpers ──────────────────────────────────────────────────────────────────────
const line = (ctx: CanvasRenderingContext2D, x0: number, y0: number, len: number, angle: number, w: number, c: string) => {
  for (let s = 0; s <= len; s++) {
    const x = Math.round(x0 + Math.sin(angle) * s);
    const y = Math.round(y0 + Math.cos(angle) * s);
    fill(ctx, x - Math.floor(w / 2), y, w, 1, c);
  }
};

const zigzag = (ctx: CanvasRenderingContext2D, cx: number, y1: number, y2: number, n: number, w: number, c: string) => {
  const seg = (y2 - y1) / n;
  for (let i = 0; i < n; i++) {
    const xa = cx + (i % 2 ? w : -w);
    const xb = cx + (i % 2 ? -w : w);
    const steps = Math.max(2, Math.ceil(Math.abs(seg)) * 2);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      fill(ctx, Math.round(xa + (xb - xa) * u) - 1, Math.round(y1 + seg * (i + u)), 2, 2, c);
    }
  }
};

// ── Walking figure (hook, real-speed walk, loop tail) ────────────────────────────────────
const WALK = { w: 64, h: 80, scale: 8, top: 470 };
const WALK_LEFT = (1080 - WALK.w * WALK.scale) / 2;

const drawWalker = (ctx: CanvasRenderingContext2D, t: number) => {
  fill(ctx, 0, 74, 64, 2, "#334155");
  for (let k = 0; k < 7; k++) {
    const x = Math.round(((((k * 12 - t * 24) % 84) + 84) % 84) - 10);
    fill(ctx, x, 77, 6, 1, "#1E293B");
  }
  const phi = t * Math.PI * 2; // 1 stride/s = 2 steps/s
  const bob = Math.round(Math.abs(Math.sin(phi)));
  const a = Math.sin(phi) * 0.45;
  line(ctx, 31, 50 - bob, 23, a, 3, "#1E3A8A");
  line(ctx, 33, 50 - bob, 23, -a, 3, "#1D4ED8");
  line(ctx, 30, 32 - bob, 14, -a * 0.8, 2, SKIN); // back arm swinging
  box(ctx, 27, 30 - bob, 10, 21, "#0EA5E9", 1);
  box(ctx, 27, 18 - bob, 10, 11, SKIN, 1);
  fill(ctx, 27, 18 - bob, 10, 3, "#1F2937");
  fill(ctx, 35, 22 - bob, 1, 2, "#020617");
  fill(ctx, 36, 33 - bob, 8, 3, SKIN); // arm holding the phone
  box(ctx, 43, 27 - bob, 4, 9, "#020617", 0);
  fill(ctx, 44, 28 - bob, 2, 6, PX.cyan);
};

const Walker: React.FC<{ t: number }> = ({ t }) => {
  const draw = useCallback((ctx: CanvasRenderingContext2D) => drawWalker(ctx, t), [t]);
  return (
    <div style={{ position: "absolute", left: WALK_LEFT, top: WALK.top }}>
      <PixelCanvas w={WALK.w} h={WALK.h} scale={WALK.scale} draw={draw} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; color: string; center?: boolean; children: React.ReactNode }> = ({ x, y, color, center, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: center ? "translateX(-50%)" : undefined }}>
    <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 20, color, textShadow: "0 3px 0 rgba(0,0,0,0.7)" }}>{children}</span>
  </div>
);

// ── MEMS chip cutaway (slow-mo) ──────────────────────────────────────────────────────────
const CHIP = { w: 120, h: 100, scale: 6, top: 500, left: 180 };

const Chip: React.FC<{ t: number }> = ({ t }) => {
  const dy = Math.max(-3, Math.min(3, Math.round(massAt(t) * 3)));
  const jolt = frameJoltAt(t);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      box(ctx, 0, 0, 120, 100, "#0F1B2D", 3);
      const ring = "#475569";
      fill(ctx, 4, 4, 112, 3, ring);
      fill(ctx, 4, 93, 112, 3, ring);
      fill(ctx, 4, 4, 3, 92, ring);
      fill(ctx, 113, 4, 3, 92, ring);
      fill(ctx, 54, 7, 12, 5, ring);
      fill(ctx, 54, 88, 12, 5, ring);
      zigzag(ctx, 60, 12, 34 + dy, 6, 6, PX.yellow);
      zigzag(ctx, 60, 66 + dy, 88, 6, 6, PX.yellow);
      // comb: moving fingers on the mass, fixed fingers on the frame (interleaved)
      for (const y of [37, 49, 61]) {
        fill(ctx, 14, y + dy, 24, 2, PX.teal);
        fill(ctx, 82, y + dy, 24, 2, PX.teal);
      }
      for (const y of [43, 55]) {
        fill(ctx, 7, y, 24, 2, "#94A3B8");
        fill(ctx, 89, y, 24, 2, "#94A3B8");
      }
      box(ctx, 38, 34 + dy, 44, 32, "#0E7490", 2);
      fill(ctx, 40, 36 + dy, 40, 2, PX.teal);
    },
    [dy],
  );
  const shift = -Math.round(jolt * 3) * 6;
  return (
    <div style={{ position: "absolute", left: CHIP.left, top: CHIP.top + shift, width: CHIP.w * CHIP.scale }}>
      <PixelCanvas w={CHIP.w} h={CHIP.h} scale={CHIP.scale} draw={draw} />
      <Label x={60 * 6} y={(50 + dy) * 6 - 10} center color={PX.ink}>WAJAN</Label>
      <Label x={68 * 6} y={18 * 6} color={PX.yellow}>SPRING</Label>
      <Label x={10 * 6} y={70 * 6} color={PX.teal}>COMB</Label>
      {jolt > 0.05 ? (
        <div style={{ position: "absolute", left: -150, top: 220 }}>
          <PixelBox border={PX.ink} bg={PX.red} bw={5} innerStyle={{ padding: "12px 14px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderBottom: `20px solid ${PX.ink}` }} />
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 16, color: PX.ink }}>JHATKA</span>
          </PixelBox>
        </div>
      ) : null}
    </div>
  );
};

// ── Zoomed comb + hair comparison ────────────────────────────────────────────────────────
const Comb: React.FC<{ t: number }> = ({ t }) => {
  const dy = Math.max(-5, Math.min(5, Math.round(massAt(t) * 5)));
  const gap = 8 + dy;
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      fill(ctx, 0, 0, 120, 80, "#0F1B2D");
      fill(ctx, 0, 14, 84, 10, "#94A3B8");
      fill(ctx, 0, 56, 84, 10, "#94A3B8");
      fill(ctx, 104, 0, 16, 80, "#0E7490");
      fill(ctx, 26, 32 + dy, 80, 10, PX.teal);
      // charge dots in the gap: denser when the gap is smaller
      const n = Math.round(60 / Math.max(2, gap));
      for (let i = 0; i < n * 3; i++) fill(ctx, 30 + ((i * 17) % 50), 24 + ((i * 7) % Math.max(1, gap)), 1, 1, PX.yellow);
    },
    [dy, gap],
  );
  return (
    <>
      <div style={{ position: "absolute", left: 180, top: 480 }}>
        <PixelCanvas w={120} h={80} scale={6} draw={draw} />
        <div style={{ position: "absolute", left: 92 * 6, top: 24 * 6 - 4, height: gap * 6 + 8, borderLeft: `6px solid ${PX.yellow}` }} />
        <Label x={95 * 6} y={24 * 6 + gap * 3 - 12} color={PX.yellow}>GAP</Label>
        <Label x={6} y={2 * 6} color="#94A3B8">FIXED</Label>
        <Label x={30 * 6} y={(43 + dy) * 6 + 6} color={PX.teal}>WAJAN SE JUDI</Label>
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 990 }}>
        {[
          { label: "GAP", value: "~2 MICRON", w: 12, color: PX.yellow },
          { label: "BAAL", value: "~70 MICRON", w: 420, color: "#B45309" },
        ].map((r) => (
          <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 20, height: 64 }}>
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 20, color: r.color, width: 110 }}>{r.label}</span>
            <div style={{ width: r.w, height: 36, background: r.color }} />
            <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 24, color: PX.ink }}>{r.value}</span>
          </div>
        ))}
      </div>
    </>
  );
};

// ── Auto-rickshaw over potholes ──────────────────────────────────────────────────────────
const AUTO = { w: 120, h: 80, scale: 6, top: 560, left: 180 };
const ROAD_SPEED = 60; // logical px per second
const REAR_X = 40;

const Auto: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const st = Math.min(simTime(t), T.freeze);
  const moving = t < T.freeze;
  let bounce = 0;
  for (const j of JOLTS) {
    if (j.kind !== "bump") continue;
    const u = (st - j.t) / 0.22;
    if (u >= 0 && u <= 1) bounce += j.amp * Math.sin(Math.PI * u);
  }
  const jitter = moving && frame % 6 < 3 ? 1 : 0;
  const dy = -Math.round(bounce * 2) + jitter;
  const pdy = -Math.round(bounce);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      fill(ctx, 0, 66, 120, 14, "#1F2937");
      for (let k = 0; k < 8; k++) fill(ctx, Math.round(((((k * 20 - st * ROAD_SPEED) % 160) + 160) % 160) - 20), 73, 8, 1, "#94A3B8");
      for (const j of JOLTS) {
        if (j.kind !== "bump") continue;
        const px = Math.round(REAR_X + (j.t - st) * ROAD_SPEED);
        if (px > -10 && px < 130) fill(ctx, px - 4, 66, 8, 2, "#020617");
      }
      box(ctx, 35, 57, 10, 10, "#020617", 3);
      fill(ctx, 39, 61, 2, 2, "#94A3B8");
      box(ctx, 83, 57, 10, 10, "#020617", 3);
      fill(ctx, 87, 61, 2, 2, "#94A3B8");
      box(ctx, 28, 40 + dy, 64, 18, "#16A34A", 2);
      box(ctx, 88, 44 + dy, 8, 12, "#16A34A", 1);
      box(ctx, 30, 19 + dy, 60, 7, PX.yellow, 2);
      fill(ctx, 31, 26 + dy, 2, 14, "#111827");
      fill(ctx, 70, 26 + dy, 2, 14, "#111827");
      fill(ctx, 86, 26 + dy, 3, 14, "#7DD3FC");
      // passenger with phone, driver
      box(ctx, 44, 28 + dy + pdy, 7, 7, SKIN, 1);
      fill(ctx, 44, 28 + dy + pdy, 7, 2, "#1F2937");
      fill(ctx, 44, 35 + dy + pdy, 8, 7, "#0EA5E9");
      fill(ctx, 52, 35 + dy + pdy, 2, 4, PX.cyan);
      box(ctx, 74, 28 + dy, 7, 7, SKIN, 1);
      fill(ctx, 74, 35 + dy, 7, 7, "#78350F");
    },
    [st, dy, pdy],
  );
  return (
    <div style={{ position: "absolute", left: AUTO.left, top: AUTO.top }}>
      <PixelCanvas w={AUTO.w} h={AUTO.h} scale={AUTO.scale} draw={draw} />
    </div>
  );
};

const drawTrophy = (ctx: CanvasRenderingContext2D) => {
  box(ctx, 3, 0, 10, 8, PX.yellow, 1);
  fill(ctx, 0, 1, 3, 4, PX.yellow);
  fill(ctx, 13, 1, 3, 4, PX.yellow);
  fill(ctx, 7, 8, 2, 4, PX.yellow);
  box(ctx, 4, 12, 8, 3, "#B45309", 0);
  fill(ctx, 5, 2, 2, 4, "#FEF9C3");
};

const Payoff: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.slam || t >= T.loop) return null;
  const age = t - T.slam;
  const scale = age < 2 / FPS ? 1.4 : age < 4 / FPS ? 1.1 : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 468, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, transform: `scale(${scale})` }}>
      <PixelCanvas w={16} h={15} scale={7} draw={drawTrophy} />
      <PixelBox border={PX.ink} bg={PX.yellow} bw={5} innerStyle={{ padding: "16px 18px 10px" }}>
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 30, color: PX.bg }}>+{RIDE_STEPS} STEPS</span>
      </PixelBox>
    </div>
  );
};

// ── Acceleration graph ───────────────────────────────────────────────────────────────────
const GRAPH = { w: 150, h: 60, scale: 6 };
const BASE_Y = 44;
const GAIN = 22;

const Graph: React.FC<{ t: number }> = ({ t }) => {
  const st = simTime(t);
  const slow = t >= T.slow && t < T.real;
  const W = slow ? 8 : 3;
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      fill(ctx, 0, 0, GRAPH.w, GRAPH.h, "#0C1626");
      fill(ctx, 0, BASE_Y, GRAPH.w, 1, PX.faint);
      const thrY = BASE_Y - Math.round(THRESHOLD * GAIN);
      for (let x = 0; x < GRAPH.w; x += 4) fill(ctx, x, thrY, 2, 1, PX.red);
      let prev = BASE_Y;
      for (let x = 0; x < GRAPH.w; x++) {
        const tt = st - W + (x / (GRAPH.w - 1)) * W;
        const y = Math.max(2, Math.min(GRAPH.h - 2, Math.round(BASE_Y - accelAt(tt) * GAIN)));
        const a = Math.min(prev, y);
        const b = Math.max(prev, y);
        fill(ctx, x, a, 1, Math.max(1, b - a + 1), y < thrY ? PX.ink : PX.teal);
        prev = y;
      }
      for (const j of joltsAt(t)) {
        const pk = peakOf(j);
        if (!counts(j) || pk > st || pk < st - W) continue;
        const x = Math.round(((pk - (st - W)) / W) * (GRAPH.w - 1));
        const y = Math.round(BASE_Y - j.amp * GAIN) - 8;
        box(ctx, x - 2, y, 5, 5, PX.yellow, 1);
        fill(ctx, x, y + 1, 1, 3, "#B45309");
      }
    },
    [t, st, W],
  );
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1190 }}>
      <PixelBox border={PX.line} bg="#0C1626" bw={6} innerStyle={{ padding: "12px 12px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color: PX.cyan }}>JHATKA (ACCELERATION)</span>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color: PX.red }}>--- STEP LINE</span>
        </div>
        <PixelCanvas w={GRAPH.w} h={GRAPH.h} scale={GRAPH.scale} draw={draw} />
      </PixelBox>
    </div>
  );
};

/** `hideCaptions` renders a clean frame for the cover background. */
export const PhoneSpringReel: React.FC<{ hideCaptions?: boolean }> = ({ hideCaptions = false }) => {
  usePixelFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = phaseAt(t);
  const flash = p.flash && t - p.from < FLASH_S ? p.flash : null;
  const st = simTime(t);
  const walking = isHook(t) || (t >= T.real && t < T.auto) || (t >= T.slowing && t < T.slow);
  const chip = t >= T.slow && t < T.comb;
  const comb = t >= T.comb && t < T.real;
  const auto = t >= T.auto && t < T.loop;
  const zoom = t >= T.slowing && t < T.slow ? (t - T.slowing) / (T.slow - T.slowing) : 0;
  const whiteFlash = [T.slow, T.comb, T.real, T.auto].some((z) => t >= z && t < z + 2 / FPS) || (t >= T.slam && t < T.slam + 2 / FPS);
  const steps = stepsAt(t);
  const payoff = t >= T.slam && t < T.loop;

  return (
    <AbsoluteFill style={{ background: PX.bg, overflow: "hidden" }}>
      <Audio src={staticFile("phone-spring/soundtrack.mp3")} />
      <SimBackground />
      {walking ? <Walker t={isHook(t) ? (t >= T.loop ? t - T.loop : t) : t} /> : null}
      {zoom > 0 ? (
        // SLOWING…: a box zooms out of the phone in the hand
        <div
          style={{
            position: "absolute",
            left: Math.round(644 - zoom * 464),
            top: Math.round(718 - zoom * 218),
            width: Math.round(24 + zoom * 696),
            height: Math.round(24 + zoom * 576),
            border: `6px solid ${PX.cyan}`,
            background: `rgba(15,27,45,${0.3 + zoom * 0.6})`,
          }}
        />
      ) : null}
      {chip ? <Chip t={t} /> : null}
      {comb ? <Comb t={t} /> : null}
      {auto ? <Auto t={t} frame={frame} /> : null}
      <Payoff t={t} />
      <Graph t={t} />
      <SpeedHud
        label={p.label}
        icon={p.icon}
        flash={flash}
        meter={Math.min(1, Math.abs(accelAt(st)) / 1.4)}
        counterLabel={"STEPS\nAAJ"}
        counter={steps}
        digits={5}
        counterColor={payoff ? PX.yellow : PX.green}
        labelColor={p.id === "freeze" ? PX.red : PX.cyan}
      />
      <Watermark style={{ position: "absolute", top: 36, right: 36 }} />
      {hideCaptions ? null : <PixelCaptions captions={CAPTIONS} cps={TYPE_CPS} />}
      {whiteFlash ? <div style={{ position: "absolute", inset: 0, background: "rgba(241,245,249,0.2)" }} /> : null}
      <Scanlines />
    </AbsoluteFill>
  );
};
