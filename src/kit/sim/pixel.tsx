/**
 * Pixel-art building blocks for no-voiceover "sim" reels (8-bit simulation explainers).
 * Palette = 60SecStack brand on navy; fonts = Press Start 2P (titles/captions) + Silkscreen (HUD).
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

export const PX = {
  bg: "#0B0F19",
  bg2: "#0F172A",
  panel: "#111827",
  line: "#1E293B",
  ink: "#F1F5F9",
  dim: "#64748B",
  faint: "#1B2A44",
  cyan: "#38BDF8",
  teal: "#22D3EE",
  green: "#10B981",
  red: "#EF4444",
  darkRed: "#450A0A",
  yellow: "#FACC15",
} as const;

export const FONT = {
  title: "'PressStart2P', monospace",
  hud: "'Silkscreen', monospace",
} as const;

/** Text style that keeps pixel fonts crisp. */
export const crisp: React.CSSProperties = {
  WebkitFontSmoothing: "none",
  textRendering: "optimizeSpeed",
  whiteSpace: "pre",
};

/** Load the pixel fonts once per render (blocks the frame until they are ready). */
export const usePixelFonts = () => {
  const [handle] = useState(() => delayRender("Loading pixel fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("PressStart2P", `url(${staticFile("fonts/PressStart2P-Regular.ttf")})`),
      new FontFace("Silkscreen", `url(${staticFile("fonts/Silkscreen-Regular.ttf")})`, { weight: "400" }),
      new FontFace("Silkscreen", `url(${staticFile("fonts/Silkscreen-Bold.ttf")})`, { weight: "700" }),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => document.fonts.add(f));
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle]);
};

/** Stepped (8-bit) corner clip-path, `p` px per step. */
export const notch = (p: number) =>
  `polygon(${p}px 0, calc(100% - ${p}px) 0, calc(100% - ${p}px) ${p}px, 100% ${p}px, 100% calc(100% - ${p}px), calc(100% - ${p}px) calc(100% - ${p}px), calc(100% - ${p}px) 100%, ${p}px 100%, ${p}px calc(100% - ${p}px), 0 calc(100% - ${p}px), 0 ${p}px, ${p}px ${p}px)`;

/** A box with a chunky pixel border and stepped corners. */
export const PixelBox: React.FC<{
  border?: string;
  bg?: string;
  bw?: number;
  style?: React.CSSProperties;
  innerStyle?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ border = PX.ink, bg = PX.bg, bw = 6, style, innerStyle, children }) => (
  <div style={{ background: border, clipPath: notch(bw), padding: bw, boxSizing: "border-box", ...style }}>
    <div style={{ background: bg, clipPath: notch(bw), width: "100%", height: "100%", boxSizing: "border-box", ...innerStyle }}>
      {children}
    </div>
  </div>
);

/**
 * A low-resolution canvas scaled up with hard pixels. `draw` runs every frame with the
 * logical (small) resolution — draw in whole pixels for an authentic 8-bit look.
 */
export const PixelCanvas: React.FC<{
  w: number;
  h: number;
  scale: number;
  draw: (ctx: CanvasRenderingContext2D, frame: number) => void;
  style?: React.CSSProperties;
}> = ({ w, h, scale, draw, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    draw(ctx, frame);
  }, [draw, frame, w, h]);
  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{ width: w * scale, height: h * scale, imageRendering: "pixelated", display: "block", ...style }}
    />
  );
};

/** Fill a rect in logical pixels. */
export const fill = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
};

/** Fill a rect with stair-stepped corners `n` px deep. */
export const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, n = 1) => {
  ctx.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const inset = n - i;
    ctx.fillRect(x + inset, y + i, w - 2 * inset, 1);
    ctx.fillRect(x + inset, y + h - 1 - i, w - 2 * inset, 1);
  }
  ctx.fillRect(x, y + n, w, h - 2 * n);
};

/** Navy backdrop with a faint dot grid, scanlines and vignette. */
export const SimBackground: React.FC<{ tint?: string }> = ({ tint }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: PX.bg }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(rgba(148,163,184,0.10) 2px, transparent 2.5px)",
        backgroundSize: "24px 24px",
        backgroundPosition: "6px 6px",
      }}
    />
    {tint ? <div style={{ position: "absolute", inset: 0, background: tint }} /> : null}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)",
      }}
    />
  </>
);

/** CRT scanlines, drawn on top of everything. */
export const Scanlines: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 2px, transparent 2px, transparent 6px)",
    }}
  />
);

/** Snap a value to a pixel grid (keeps moving elements on whole "pixels"). */
export const snap = (v: number, grid = 6) => Math.round(v / grid) * grid;
