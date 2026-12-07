import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { pop, ramp, windowed } from "../../kit/cine/timing";
import { C, FONT, W } from "../../kit/cine/tokens";
import { Chip, GridBg, HudPanel } from "../../kit/cine/ui";
import { beat, cue, LOOP_AT } from "./cues";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ───────────── lock icon ───────────── */
export const LockIcon: React.FC<{ size: number; lit: number; open?: number; colour?: string }> = ({ size, lit, open = 0, colour }) => {
  const col = colour ?? (lit > 0.5 ? C.amber : "rgba(150,190,255,0.35)");
  const glow = lit > 0.5 ? `drop-shadow(0 0 ${size * 0.18}px rgba(245,197,66,${0.7 * lit}))` : undefined;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 40 46" style={{ filter: glow, overflow: "visible" }}>
      <path d={`M11 ${20 - open * 6} V13 a9 9 0 0 1 18 0 V20`} fill="none" stroke={col} strokeWidth={4.5} strokeLinecap="round" transform={open ? `translate(${open * 8} 0)` : undefined} />
      <rect x={5} y={20} width={30} height={24} rx={5} fill={lit > 0.5 ? col : "rgba(14,26,46,0.9)"} stroke={col} strokeWidth={3} />
      <circle cx={20} cy={31} r={3.4} fill={lit > 0.5 ? C.baseDeep : col} />
      <rect x={18.6} y={32} width={2.8} height={6} rx={1.2} fill={lit > 0.5 ? C.baseDeep : col} />
    </svg>
  );
};

const LOCK_CUES = ["lock1", "lock2", "lock3", "lock4"];

/** Version B progress meter: 4 locks top-right under the watermark; each lights when explained. */
export const LockMeter: React.FC = () => {
  const f = useCurrentFrame();
  const start = cue("locks");
  const end = cue("allLocks");
  if (f < start - 2 || f > end + 8) return null;
  const o = windowed(f, start - 2, end + 8, 6, 8);
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        top: 140,
        opacity: o,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 16px",
        borderRadius: 14,
        background: "rgba(8,17,31,0.74)",
        border: `1.5px solid ${C.stroke}`,
      }}
    >
      <div style={{ fontFamily: FONT.mono, fontSize: 16, letterSpacing: "0.2em", color: C.dim, marginRight: 4 }}>TAALE</div>
      {LOCK_CUES.map((id, i) => {
        const inP = pop(f, start + i * 4, 12);
        const lit = f >= cue(id) ? 1 : 0;
        const bump = f >= cue(id) && f < cue(id) + 10 ? 1 + Math.sin(((f - cue(id)) / 10) * Math.PI) * 0.3 : 1;
        return (
          <div key={id} style={{ transform: `scale(${inP * bump})` }}>
            <LockIcon size={38} lit={lit} />
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── a token pill that flies between two points ───────────── */
const Token: React.FC<{ text: string; from: [number, number]; to: [number, number]; at: number; dur?: number; until?: number; tone: "cyan" | "amber" | "green" | "red"; dashed?: boolean; label?: string }> = ({
  text,
  from,
  to,
  at,
  dur = 18,
  until = 1e9,
  tone,
  dashed,
  label,
}) => {
  const f = useCurrentFrame();
  if (f < at - 2 || f > until) return null;
  const t = interpolate(f, [at, at + dur], [0, 1], { ...clampOpt, easing: Easing.inOut(Easing.cubic) });
  const x = from[0] + (to[0] - from[0]) * t;
  const y = from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 60;
  const col = tone === "cyan" ? C.cyan : tone === "amber" ? C.amber : tone === "green" ? C.green : C.red;
  const o = windowed(f, at - 2, until, 4, 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: o, textAlign: "center" }}>
      {label ? <div style={{ fontFamily: FONT.mono, fontSize: 18, letterSpacing: "0.2em", color: col, marginBottom: 6 }}>{label}</div> : null}
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 36,
          color: col,
          padding: "10px 20px",
          borderRadius: 12,
          background: "rgba(8,17,31,0.92)",
          border: `2.5px ${dashed ? "dashed" : "solid"} ${col}`,
          boxShadow: `0 0 24px ${col}55`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** hex scramble that settles to `final` */
const scramble = (final: string, f: number, at: number, dur = 10) => {
  if (f >= at + dur) return final;
  const hex = "0123456789ABCDEF";
  return final
    .split("")
    .map((ch, i) => (ch === " " ? " " : hex[Math.floor(Math.abs(Math.sin((f + i * 7) * 12.9898) * 43758) % 16)]))
    .join("");
};

/* ═════════════════════ Shot 3: challenge → response (beat b3) ═════════════════════ */
export const ChallengePanel: React.FC = () => {
  const f = useCurrentFrame();
  const b3 = beat("b3");
  const P_L: [number, number] = [270, 820];
  const linkDraw = ramp(f, b3, 16);
  const strike = ramp(f, cue("nonumber"), 10);
  const keyP = pop(f, cue("key"), 12);
  const tap2 = f >= cue("new");
  const codeText = tap2 ? scramble("E5F2 9A13", f, cue("new"), 12) : "7D19 C4E2";
  const bankIn = ramp(f, cue("copy") - 4, 12);
  const denied = f >= cue("declined");
  const deniedFlash = denied && f < cue("declined") + 14 ? Math.floor((f - cue("declined")) / 4) % 2 : 0;
  // camera on the panel: push in on the chip for the key, pull back as the code returns
  const camZ = interpolate(
    f,
    [b3, cue("random") - 4, cue("key") - 6, cue("key") + 20, cue("code") + 4, cue("new") + 4, cue("term2"), cue("copy")],
    [1.0, 1.08, 1.32, 1.36, 1.1, 1.16, 1.0, 1.0],
    { ...clampOpt, easing: Easing.inOut(Easing.cubic) },
  );
  const camX = interpolate(f, [cue("random") - 4, cue("key") - 6, cue("code") + 4, cue("term2")], [540, 760, 560, 540], { ...clampOpt, easing: Easing.inOut(Easing.cubic) });
  const camY = interpolate(f, [cue("random") - 4, cue("key") - 6, cue("code") + 4, cue("term2"), cue("copy") + 4], [900, 900, 900, 900, 1020], { ...clampOpt, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <GridBg />
      <AbsoluteFill style={{ transformOrigin: `${camX}px ${camY}px`, transform: `scale(${camZ})` }}>
      {/* link line */}
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={480} y1={820} x2={480 + 120 * linkDraw} y2={820} stroke={C.cyan} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-f * 2} opacity={0.8} />
      </svg>
      <HudPanel title="POS MACHINE" x={60} y={560} w={420} h={520} />
      <HudPanel title="CARD KI CHIP" x={600} y={560} w={420} h={520} style={{ borderColor: keyP > 0.5 ? C.amber : C.stroke }} />
      {/* POS glyph */}
      <div style={{ position: "absolute", left: 200, top: 650, width: 140, height: 220, borderRadius: 18, border: `3px solid ${C.cyan}`, background: "rgba(79,227,240,0.06)" }}>
        <div style={{ margin: "18px 16px", height: 74, borderRadius: 8, background: denied ? C.red : f >= cue("code") + 18 ? C.green : "#12405A" }} />
      </div>
      {/* chip glyph */}
      <div style={{ position: "absolute", left: 740, top: 660, width: 140, height: 110, borderRadius: 14, background: "#D9B25A", border: "3px solid #8A6A2A", boxShadow: keyP > 0.5 ? `0 0 40px rgba(245,197,66,0.6)` : undefined }}>
        <div style={{ position: "absolute", left: 66, top: 0, bottom: 0, width: 3, background: "#8A6A2A" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 52, height: 3, background: "#8A6A2A" }} />
      </div>
      {/* card number the chip refuses to send */}
      {f >= cue("nonumber") - 6 ? (
        <div style={{ position: "absolute", left: 810, top: 900, transform: "translate(-50%,-50%)", opacity: ramp(f, cue("nonumber") - 6, 8), fontFamily: FONT.mono, fontWeight: 700, fontSize: 32, color: C.text, whiteSpace: "nowrap" }}>
          4532 •••• 9010
          <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 5, background: C.red, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
        </div>
      ) : null}
      <Chip text="Number nahi dega" at={cue("nonumber") + 4} until={cue("random") - 2} x={810} y={980} tone="bad" size={38} />
      {/* challenge: random number POS → chip */}
      <Token text={scramble("8F3A 21C7", f, cue("random"), 8)} label="RANDOM NO." from={P_L} to={[810, 980]} at={cue("random")} until={cue("code") - 4} tone="cyan" />
      {/* secret key inside the chip */}
      {f >= cue("key") - 2 ? (
        <div style={{ position: "absolute", left: 810, top: 1035, transform: `translate(-50%,-50%) scale(${keyP})`, display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.16em", color: C.amber }}>
          <svg width={54} height={28} viewBox="0 0 54 28">
            <circle cx={12} cy={14} r={9} fill="none" stroke={C.amber} strokeWidth={4} />
            <path d="M21 14 H50 M42 14 V22 M34 14 V20" stroke={C.amber} strokeWidth={4} strokeLinecap="round" />
          </svg>
          SECRET KEY
        </div>
      ) : null}
      {/* response: signed code chip → POS */}
      <Token text={codeText} label={tap2 ? "TAP #2 · NAYA CODE" : "SIGNED CODE"} from={[810, 980]} to={[270, 980]} at={cue("code")} until={cue("copy") + 2} tone="green" />
      {/* replay attempt */}
      {f >= cue("copy") - 4 ? (
        <HudPanel title="BANK" x={300} y={1160} w={480} h={240} style={{ opacity: bankIn, borderColor: denied ? C.red : C.stroke, background: deniedFlash ? "rgba(240,80,110,0.35)" : undefined }} />
      ) : null}
      <Token text="E5F2 9A13" label="COPY · DOBARA" from={[270, 980]} to={[540, 1300]} at={cue("copy") + 2} dur={20} tone={denied ? "red" : "amber"} dashed />
      <Chip text="Declined" at={cue("declined")} x={540} y={1440} tone="bad" size={50} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ═════════════════════ Shot 5: the money trail (beat b5) ═════════════════════ */
const TRAIL = "M 300 800 C 300 980, 520 900, 560 1060";
export const MoneyTrail: React.FC = () => {
  const f = useCurrentFrame();
  const b5 = beat("b5");
  const posIn = pop(f, b5 - 2, 14);
  // the trail draws slowly from the KYC chip to the account (keeps the frame moving)
  const draw = interpolate(f, [cue("kyc") + 4, cue("named")], [0, 1], { ...clampOpt, easing: Easing.inOut(Easing.quad) });
  const ev = evolvePath(draw, TRAIL);
  const len = getLength(TRAIL);
  const acc = pop(f, cue("named") - 2, 14);
  const rbiP = pop(f, cue("rbi"), 12);
  const amount = Math.round(interpolate(f, [cue("cap") - 6, cue("cap") + 12], [0, 5000], { ...clampOpt, easing: Easing.out(Easing.cubic) }));
  const capP = ramp(f, cue("cap") - 8, 8);
  const screenOk = f >= b5 + 10;
  return (
    <AbsoluteFill>
      <GridBg />
      {/* payment pulses from the POS: something moves from the first frame */}
      {[0, 1, 2].map((k) => {
        const age = ((f - b5 + k * 16) % 48) / 48;
        return f >= b5 ? (
          <div key={k} style={{ position: "absolute", left: 300 - 60 - age * 140, top: 600 - 60 - age * 140, width: 120 + age * 280, height: 120 + age * 280, borderRadius: "50%", border: `3px solid ${C.cyan}`, opacity: (1 - age) * 0.6 }} />
        ) : null;
      })}
      {/* POS */}
      <div style={{ position: "absolute", left: 300, top: 600, width: 220, height: 330, transform: `translate(-50%,-50%) scale(${posIn})`, borderRadius: 24, border: `4px solid ${C.cyan}`, background: "rgba(14,26,46,0.95)", boxShadow: `0 0 40px rgba(79,227,240,0.25)` }}>
        <div style={{ margin: "22px 20px", height: 110, borderRadius: 10, background: screenOk ? C.green : "#12405A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: "#062016" }}>
          {screenOk ? "₹ ✓" : ""}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, margin: "0 22px" }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ height: 26, borderRadius: 6, background: "#2A3B60" }} />
          ))}
        </div>
      </div>
      <Chip text="Merchant KYC ✓" at={cue("kyc")} x={720} y={540} tone="good" size={52} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={TRAIL} fill="none" stroke={C.cyan} strokeWidth={7} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      </svg>
      {/* ₹ coins riding the drawn part of the trail */}
      {f >= cue("kyc") + 4
        ? [0, 1, 2, 3].map((k) => {
            const t = (((f - cue("kyc")) * 0.025 + k * 0.25) % 1) * draw;
            const pt = getPointAtLength(TRAIL, t * len) ?? { x: 300, y: 800 };
            return (
              <div key={k} style={{ position: "absolute", left: pt.x, top: pt.y, transform: "translate(-50%,-50%)", width: 46, height: 46, borderRadius: "50%", background: C.amber, color: C.baseDeep, fontFamily: FONT.ui, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px rgba(245,197,66,0.6)" }}>
                ₹
              </div>
            );
          })
        : null}
      {/* named merchant account */}
      {f >= cue("named") - 4 ? (
        <div style={{ position: "absolute", left: 560, top: 1070, transform: `translate(-50%,0) scale(${acc})`, transformOrigin: "50% 0" }}>
          <HudPanel title="MERCHANT ACCOUNT" x={-300} y={0} w={600} h={230} style={{ borderColor: C.green }}>
            <div style={{ padding: "14px 26px", fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, color: C.text }}>Sharma General Store</div>
            <div style={{ padding: "0 26px", display: "flex", gap: 22, fontFamily: FONT.mono, fontSize: 26, color: C.green }}>
              <span>PAN ✓</span>
              <span>BANK A/C ✓</span>
              <span>KYC ✓</span>
            </div>
          </HudPanel>
        </div>
      ) : null}
      {/* RBI cap */}
      {f >= cue("rbi") - 2 ? (
        <div style={{ position: "absolute", left: 540, top: 1400, transform: `translate(-50%,-50%) scale(${rbiP})`, display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, letterSpacing: "0.2em", color: C.amber, border: `2.5px solid ${C.amber}`, borderRadius: 12, padding: "8px 16px" }}>RBI</div>
          <div style={{ opacity: capP, fontFamily: FONT.ui, fontWeight: 800, fontSize: 96, color: C.text, fontVariantNumeric: "tabular-nums" }}>
            ₹{amount.toLocaleString("en-IN")}
            <span style={{ fontSize: 34, fontWeight: 600, color: C.dim, marginLeft: 14 }}>MAX</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ═════════════════════ Shot 6a: four locks vs a small prize (beat b6) ═════════════════════ */
export const LockFinale: React.FC = () => {
  const f = useCurrentFrame();
  const b6 = beat("b6");
  const prizeP = pop(f, cue("prize"), 12);
  return (
    <AbsoluteFill>
      <GridBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 34 }}>
        {[0, 1, 2, 3].map((i) => {
          const p = pop(f, b6 + i * 5, 12);
          const pulse = 1 + Math.max(0, Math.sin((f - b6 - i * 8) * 0.18)) * 0.06;
          return (
            <div key={i} style={{ transform: `scale(${p * pulse})` }}>
              <LockIcon size={170} lit={1} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center", fontFamily: FONT.mono, fontWeight: 700, fontSize: 44, letterSpacing: "0.3em", color: C.amber, opacity: ramp(f, b6 + 10, 10) }}>
        4 TAALE
      </div>
      {f >= cue("prize") - 2 ? (
        <div style={{ position: "absolute", left: 540, top: 1060, transform: `translate(-50%,-50%) scale(${prizeP})`, textAlign: "center" }}>
          <div style={{ fontFamily: FONT.mono, fontSize: 26, letterSpacing: "0.24em", color: C.dim }}>INAAM</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 84, color: C.text }}>
            sirf <span style={{ color: C.red }}>₹5,000</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** On-screen share line (text only, never spoken), from the prize line until the loop cut. */
export const ShareLine: React.FC = () => {
  const f = useCurrentFrame();
  const at = cue("prize") + 6;
  if (f < at || f >= LOOP_AT) return null;
  const o = ramp(f, at, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1290,
        opacity: o,
        transform: `translateY(${(1 - o) * 16}px)`,
        padding: "20px 28px",
        borderRadius: 18,
        background: "rgba(8,17,31,0.86)",
        border: `2px solid ${C.amber}`,
        textAlign: "center",
        fontFamily: FONT.ui,
        fontWeight: 700,
        fontSize: 40,
        lineHeight: 1.25,
        color: C.text,
      }}
    >
      Us dost ko bhejo jo card <span style={{ color: C.amber }}>foil mein lapet ke</span> rakhta hai
    </div>
  );
};
