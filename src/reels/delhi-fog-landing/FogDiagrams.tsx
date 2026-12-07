import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { pop, ramp } from "../../kit/cine/timing";
import { C, FONT } from "../../kit/cine/tokens";
import { Chip, GridBg, HudPanel, Kicker } from "../../kit/cine/ui";
import { beat, cue } from "./cues";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BEAM_A = "#4FE3F0";
const BEAM_B = "#F5C542";

/* ═════════════ ILS cockpit display (overlay on the 3D x-ray view) ═════════════ */
export const IlsHud: React.FC = () => {
  const f = useCurrentFrame();
  const at = cue("centre") - 30;
  const until = beat("b4") + 4;
  if (f < at - 6 || f > until) return null;
  const inP = pop(f, at - 6, 15);
  const out = interpolate(f, [until - 8, until], [1, 0], clampOpt);
  // before "barabar": the 150 Hz side dominates (plane slightly right & low); then both equalise
  const eq = interpolate(f, [cue("centre") - 10, cue("centre") + 6], [0, 1], clampOpt);
  const a = 0.35 + 0.3 * eq; // 90 Hz level
  const b = 0.95 - 0.3 * eq; // 150 Hz level
  const dev = (b - a) * 160; // needle offset px
  const ok = eq > 0.98;
  return (
    <div style={{ position: "absolute", left: 90, top: 1060, opacity: Math.min(1, inP * 1.3) * out, transform: `translateY(${(1 - inP) * 30}px)` }}>
      <HudPanel title="ILS · COCKPIT" x={0} y={0} w={900} h={420} style={{ border: `2px solid ${ok ? C.green : C.stroke}` }}>
        {/* attitude-style box with two needles */}
        <svg width={900} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={40} y={70} width={300} height={300} rx={18} fill="rgba(8,17,31,0.8)" stroke={C.stroke} strokeWidth={2} />
          {[-2, -1, 1, 2].map((k) => (
            <g key={k}>
              <circle cx={190 + k * 50} cy={220} r={6} fill="none" stroke={C.dim} strokeWidth={2} />
              <circle cx={190} cy={220 + k * 50} r={6} fill="none" stroke={C.dim} strokeWidth={2} />
            </g>
          ))}
          <rect x={185} y={215} width={10} height={10} fill={C.amber} />
          {/* localizer needle (vertical), glide-slope needle (horizontal) */}
          <line x1={190 + dev} y1={90} x2={190 + dev} y2={350} stroke={ok ? C.green : "#FF8AD8"} strokeWidth={6} strokeLinecap="round" />
          <line x1={60} y1={220 + dev * 0.6} x2={320} y2={220 + dev * 0.6} stroke={ok ? C.green : "#FF8AD8"} strokeWidth={6} strokeLinecap="round" />
          {/* tone bars */}
          {[
            { label: "90 Hz", v: a, col: BEAM_A, y: 120 },
            { label: "150 Hz", v: b, col: BEAM_B, y: 220 },
          ].map((t) => (
            <g key={t.label}>
              <text x={390} y={t.y} fill={C.dim} fontFamily={FONT.mono} fontSize={24}>
                {t.label}
              </text>
              <rect x={390} y={t.y + 14} width={460} height={34} rx={8} fill="rgba(150,190,255,0.12)" />
              <rect x={390} y={t.y + 14} width={460 * t.v} height={34} rx={8} fill={t.col} />
            </g>
          ))}
          <text x={390} y={350} fill={ok ? C.green : C.dim} fontFamily={FONT.chip} fontWeight={700} fontSize={40}>
            {ok ? "BARABAR = SEEDHA RAASTA ✓" : "EK TARAF ZYADA → MUDO"}
          </text>
        </svg>
      </HudPanel>
    </div>
  );
};

/* ═════════════ three autopilots ═════════════ */
export const AutopilotVote: React.FC = () => {
  const f = useCurrentFrame();
  const fail = cue("onefail");
  const boxes = [0, 1, 2].map((i) => {
    const at = cue("three") + i * 6;
    const p = pop(f, at - 2, 14);
    const dead = i === 1 && f >= fail;
    const x = 130 + i * 290;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: 640,
          width: 240,
          height: 260,
          transform: `scale(${0.6 + 0.4 * p})`,
          opacity: Math.min(1, p * 1.4),
          background: C.panel,
          border: `2px solid ${dead ? C.red : C.cyan}`,
          borderRadius: 22,
          textAlign: "center",
          boxShadow: dead ? "0 0 30px rgba(240,80,110,0.35)" : "0 0 24px rgba(79,227,240,0.18)",
        }}
      >
        <div style={{ fontFamily: FONT.mono, fontSize: 22, letterSpacing: "0.22em", color: C.dim, marginTop: 30 }}>AUTOPILOT</div>
        <div style={{ fontFamily: FONT.chip, fontWeight: 700, fontSize: 110, color: dead ? C.red : C.text, lineHeight: 1.1 }}>{i + 1}</div>
        <div style={{ fontFamily: FONT.chip, fontWeight: 700, fontSize: 38, color: dead ? C.red : C.green }}>{dead ? "✕ FAIL" : "✓ OK"}</div>
      </div>
    );
  });
  const result = pop(f, fail + 16);
  return (
    <AbsoluteFill>
      <GridBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 72, color: C.text, opacity: ramp(f, cue("three") - 20, 12) }}>
        Ek computer <span style={{ color: C.red }}>galat</span> ho gaya to?
      </div>
      {boxes}
      {f >= fail + 16 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1040,
            transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * result})`,
            background: C.green,
            color: "#062016",
            fontFamily: FONT.chip,
            fontWeight: 700,
            fontSize: 56,
            padding: "12px 34px",
            borderRadius: 14,
            whiteSpace: "nowrap",
          }}
        >
          2 OK → LANDING POORI ✓
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ═════════════ the three keys + DGCA ═════════════ */
const KeyIcon: React.FC<{ kind: "runway" | "plane" | "pilot"; col: string }> = ({ kind, col }) => (
  <svg width={90} height={90} viewBox="0 0 90 90" fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {kind === "runway" ? (
      <>
        <path d="M30 82 L40 8 L50 8 L60 82 Z" />
        <line x1={45} y1={20} x2={45} y2={32} />
        <line x1={45} y1={44} x2={45} y2={58} />
        <line x1={45} y1={68} x2={45} y2={78} />
      </>
    ) : kind === "plane" ? (
      <path d="M45 8 C49 8 50 14 50 20 L50 36 L82 52 L82 60 L50 50 L50 70 L60 78 L60 84 L45 80 L30 84 L30 78 L40 70 L40 50 L8 60 L8 52 L40 36 L40 20 C40 14 41 8 45 8 Z" />
    ) : (
      <>
        <circle cx={45} cy={30} r={16} />
        <path d="M16 84 C16 62 28 54 45 54 C62 54 74 62 74 84" />
        <path d="M28 22 L62 22" />
      </>
    )}
  </svg>
);

export const ThreeKeys: React.FC = () => {
  const f = useCurrentFrame();
  const keys: { id: "runway" | "plane" | "pilot"; at: number; label: string }[] = [
    { id: "runway", at: cue("krunway"), label: "CAT III RUNWAY" },
    { id: "plane", at: cue("kplane"), label: "CAT III PLANE" },
    { id: "pilot", at: cue("kpilot"), label: "CAT III TRAINED PILOT" },
  ];
  const divert = cue("divert");
  const dgca = cue("dgca");
  const fine = cue("fine");
  const shift = interpolate(f, [dgca - 6, dgca + 10], [0, -190], clampOpt);
  const titleO = ramp(f, cue("keys") - 4, 10) * (1 - ramp(f, dgca - 10, 8));
  return (
    <AbsoluteFill>
      <GridBg />
      <Kicker text="ASLI TWIST" at={beat("b5")} until={dgca - 4} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 300,
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 800,
          fontSize: 70,
          color: C.text,
          opacity: titleO,
        }}
      >
        Fog mein <span style={{ color: C.amber }}>teen chaabi</span>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, transform: `translateY(${shift}px)` }}>
        {keys.map((k, i) => {
          const p = pop(f, k.at - 2, 14);
          const missing = k.id === "pilot" && f >= divert;
          const col = missing ? C.red : C.amber;
          return (
            <div
              key={k.id}
              style={{
                position: "absolute",
                left: 120,
                top: 470 + i * 170,
                width: 840,
                height: 140,
                opacity: f < k.at - 2 ? 0.15 : Math.min(1, 0.3 + p) * (missing ? 0.55 + 0.45 * Math.abs(Math.sin(f * 0.25)) : 1),
                transform: `translateX(${(1 - Math.min(1, p)) * -40}px)`,
                background: C.panel,
                border: `2px solid ${f >= k.at - 2 ? col : C.stroke}`,
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "0 30px",
                boxSizing: "border-box",
              }}
            >
              <KeyIcon kind={k.id} col={f >= k.at - 2 ? col : C.dim} />
              <div style={{ fontFamily: FONT.chip, fontWeight: 700, fontSize: 56, color: C.text, flex: 1 }}>{k.label}</div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 56, color: missing ? C.red : C.green }}>{f < k.at ? "" : missing ? "✕" : "✓"}</div>
            </div>
          );
        })}
      </div>
      <Chip text="Ek bhi kam → Divert" at={divert} until={dgca + 4} x={540} y={1060} tone="bad" size={60} />
      {f >= dgca - 4 ? (
        <div style={{ position: "absolute", left: 120, top: 860, width: 840, opacity: pop(f, dgca - 4, 15), transform: `translateY(${(1 - Math.min(1, pop(f, dgca - 4, 15))) * 40}px)` }}>
          <HudPanel x={0} y={0} w={840} h={360} style={{ border: `2px solid ${C.red}` }}>
            <div style={{ position: "absolute", left: 34, top: 30, fontFamily: FONT.mono, fontSize: 24, letterSpacing: "0.22em", color: C.red }}>DGCA · JAN 2024</div>
            <div style={{ position: "absolute", left: 34, top: 80, fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: C.text, lineHeight: 1.25 }}>
              Air India · SpiceJet
              <div style={{ fontWeight: 500, fontSize: 30, color: C.dim, marginTop: 6 }}>Dec 2023 fog: bina CAT III training wale pilot</div>
            </div>
            {f >= fine - 3 ? (
              <div
                style={{
                  position: "absolute",
                  left: 34,
                  top: 230,
                  fontFamily: FONT.chip,
                  fontWeight: 700,
                  fontSize: 92,
                  color: C.amber,
                  transform: `scale(${0.7 + 0.3 * pop(f, fine - 3)})`,
                  transformOrigin: "left center",
                }}
              >
                ₹30 LAKH × 2
              </div>
            ) : null}
          </HudPanel>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
