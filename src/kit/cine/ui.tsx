import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Watermark } from "../Watermark";
import { C, FONT, H, W } from "./tokens";
import { pop, ramp, windowed } from "./timing";

/* ───────────── Header: series tag left, brand watermark right (always on) ───────────── */
export const CineHeader: React.FC<{ series: string; ep?: number }> = ({ series, ep }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        height: 240,
        background: `linear-gradient(180deg, rgba(8,17,31,0.78) 0%, rgba(8,17,31,0.35) 60%, rgba(8,17,31,0) 100%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 64,
        left: 56,
        right: 56,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 600,
          fontSize: 26,
          letterSpacing: "0.18em",
          color: C.dim,
          background: "rgba(8,17,31,0.55)",
          border: `1px solid ${C.stroke}`,
          borderRadius: 10,
          padding: "10px 16px",
        }}
      >
        {series}
        {ep !== undefined ? (
          <>
            {" "}
            <span style={{ color: C.dim }}>·</span> <span style={{ color: C.amber }}>EP {ep}</span>
          </>
        ) : null}
      </div>
      <Watermark />
    </div>
  </AbsoluteFill>
);

/* ───────────── Keyword chip ───────────── */
export type ChipTone = "neutral" | "good" | "bad" | "concept";
const toneStyle = (tone: ChipTone): React.CSSProperties => {
  switch (tone) {
    case "good":
      return { background: C.green, color: "#062016", border: "none" };
    case "bad":
      return { background: C.red, color: "#fff", border: "none" };
    case "concept":
      return { background: "rgba(14,26,46,0.88)", color: C.amber, border: `2px solid ${C.amber}` };
    default:
      return { background: "rgba(14,26,46,0.88)", color: C.text, border: `1.5px solid ${C.stroke}` };
  }
};

export const Chip: React.FC<{
  text: string;
  at: number;
  until?: number;
  x: number;
  y: number;
  tone?: ChipTone;
  size?: number;
  anchor?: "center" | "left" | "right";
}> = ({ text, at, until = 1e9, x, y, tone = "neutral", size = 46, anchor = "center" }) => {
  const f = useCurrentFrame();
  if (f < at - 2 || f > until) return null;
  const p = pop(f, at - 2);
  const o = windowed(f, at - 2, until, 6, 6);
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${0.6 + 0.4 * p})`,
        opacity: o,
        fontFamily: FONT.chip,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        padding: `${size * 0.18}px ${size * 0.42}px`,
        borderRadius: size * 0.22,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        ...toneStyle(tone),
      }}
    >
      {text}
    </div>
  );
};

/* ───────────── "This is called" term card ───────────── */
export const TermCard: React.FC<{ term: string; sub?: string; at: number; hold?: number; y?: number }> = ({
  term,
  sub,
  at,
  hold = 96,
  y = 1180,
}) => {
  const f = useCurrentFrame();
  if (f < at - 4 || f > at + hold + 10) return null;
  const inP = ramp(f, at - 4, 12);
  const o = windowed(f, at - 4, at + hold + 10, 10, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2,
        top: y,
        transform: `translate(-50%, ${-50 + (1 - inP) * 14}%)`,
        opacity: o,
        background: "rgba(10,20,36,0.90)",
        border: `2px solid ${C.amber}`,
        borderRadius: 18,
        padding: "22px 46px 26px",
        textAlign: "center",
        boxShadow: `0 0 40px rgba(245,197,66,0.25), 0 12px 40px rgba(0,0,0,0.5)`,
        minWidth: 520,
      }}
    >
      <div style={{ fontFamily: FONT.mono, fontSize: 20, letterSpacing: "0.32em", color: C.amber, fontWeight: 600 }}>
        THIS IS CALLED
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 70, color: C.text, marginTop: 6, lineHeight: 1.05 }}>
        {term}
      </div>
      {sub ? (
        <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 28, color: C.dim, marginTop: 8 }}>{sub}</div>
      ) : null}
    </div>
  );
};

/* ───────────── Section kicker (typewriter) ───────────── */
export const Kicker: React.FC<{ text: string; at: number; until: number; y?: number }> = ({ text, at, until, y = 200 }) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const n = Math.min(text.length, Math.floor((f - at) / 1.5));
  const o = windowed(f, at, until, 4, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: y,
        opacity: o,
        fontFamily: FONT.mono,
        fontWeight: 600,
        fontSize: 26,
        letterSpacing: "0.22em",
        color: C.amber,
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: "rgba(8,17,31,0.62)",
        padding: "8px 16px 8px 12px",
        borderRadius: 10,
      }}
    >
      <span style={{ display: "inline-block", width: 44, height: 2, background: C.amber }} />
      {text.slice(0, n)}
    </div>
  );
};

/* ───────────── Speech / thought bubble ───────────── */
export const Bubble: React.FC<{
  text: string;
  at: number;
  until?: number;
  x: number;
  y: number;
  size?: number;
  tail?: "left" | "right" | "none";
}> = ({ text, at, until = 1e9, x, y, size = 44, tail = "left" }) => {
  const f = useCurrentFrame();
  if (f < at - 2 || f > until) return null;
  const p = pop(f, at - 2, 12);
  const o = windowed(f, at - 2, until, 5, 6);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * p})`,
        opacity: o,
        background: "#FFFFFF",
        color: "#0B1220",
        fontFamily: FONT.ui,
        fontWeight: 700,
        fontSize: size,
        padding: `${size * 0.36}px ${size * 0.6}px`,
        borderRadius: size * 0.7,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      }}
    >
      {text}
      {tail !== "none" ? (
        <div
          style={{
            position: "absolute",
            bottom: -16,
            [tail === "left" ? "left" : "right"]: size * 0.9,
            width: 0,
            height: 0,
            borderLeft: "14px solid transparent",
            borderRight: "14px solid transparent",
            borderTop: "20px solid #FFFFFF",
          }}
        />
      ) : null}
    </div>
  );
};

/* ───────────── Glass HUD panel ───────────── */
export const HudPanel: React.FC<{
  title?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, x, y, w, h, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: C.panel,
      border: `1.5px solid ${C.stroke}`,
      borderRadius: 22,
      backdropFilter: "blur(12px)",
      boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
      overflow: "hidden",
      ...style,
    }}
  >
    {title ? (
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: "0.22em",
          color: C.dim,
          padding: "20px 26px 0",
        }}
      >
        {title}
      </div>
    ) : null}
    {children}
  </div>
);

/* ───────────── Grid background for diagram shots ───────────── */
export const GridBg: React.FC = () => {
  const f = useCurrentFrame();
  const off = (f * 0.07) % 60;
  return (
    <AbsoluteFill style={{ background: C.base }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          backgroundPosition: `0 ${off}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(79,227,240,0.08) 0%, rgba(14,26,46,0) 60%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ───────────── Shot wrapper: blur-dissolve in/out through the navy base ───────────── */
export const Shot: React.FC<{
  from: number;
  to: number;
  children: React.ReactNode;
  inFx?: "blur" | "push" | "cut";
  outFx?: "blur" | "push" | "cut";
  /** transition length in frames (both ends); slower = calmer (outro uses ~26) */
  T?: number;
  pad?: number;
}> = ({ from, to, children, inFx = "blur", outFx = "blur", T = 12, pad }) => {
  const f = useCurrentFrame();
  const half = pad ?? Math.round(T / 2);
  const start = from - half;
  const end = to + half;
  if (f < start || f >= end) return null;
  const inT = inFx === "cut" ? 1 : ramp(f, start, T, Easing.out(Easing.quad));
  const outT = outFx === "cut" ? 0 : interpolate(f, [end - T, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blur = (1 - inT) * 14 + outT * 14;
  let scale = 1;
  if (inFx === "push") scale *= 1.08 - 0.08 * inT;
  if (outFx === "push") scale *= 1 + outT * 0.6;
  const opacity = Math.min(inT, 1 - outT);
  return (
    <AbsoluteFill style={{ opacity, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};

/* ───────────── Sign-off line over the final (looping) shot ───────────── */
export const SignOff: React.FC<{ line1: string; line2: string; at: number }> = ({ line1, line2, at }) => {
  const f = useCurrentFrame();
  if (f < at - 4) return null;
  const a = ramp(f, at - 4, 14);
  const b = ramp(f, at + 18, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1250,
        padding: "34px 0 38px",
        textAlign: "center",
        background: `linear-gradient(180deg, rgba(8,17,31,0) 0%, rgba(8,17,31,${0.82 * a}) 22%, rgba(8,17,31,${0.82 * a}) 78%, rgba(8,17,31,0) 100%)`,
      }}
    >
      <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 58, color: C.text, opacity: a, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        {line1}
      </div>
      <div
        style={{
          fontFamily: FONT.ui,
          fontWeight: 500,
          fontSize: 32,
          color: C.amber,
          marginTop: 10,
          opacity: b,
          textShadow: "0 4px 20px rgba(0,0,0,0.6)",
        }}
      >
        {line2}
      </div>
    </div>
  );
};

export const FULL: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H };
