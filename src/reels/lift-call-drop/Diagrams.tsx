import { evolvePath } from "@remotion/paths";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { pop, ramp, windowed } from "../../kit/cine/timing";
import { C, FONT } from "../../kit/cine/tokens";
import { Bubble, Chip, GridBg, HudPanel, Kicker } from "../../kit/cine/ui";
import { beat, cue } from "./cues";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ───────────── line-art helpers ───────────── */
const TowerArt: React.FC<{ x: number; y: number; h: number; stroke?: string }> = ({ x, y, h, stroke = C.cyan }) => {
  const w0 = h * 0.22;
  const w1 = h * 0.06;
  const segs = 6;
  const lines: string[] = [`M${x - w0} ${y + h} L${x - w1} ${y} L${x + w1} ${y} L${x + w0} ${y + h}`];
  for (let i = 0; i < segs; i++) {
    const ya = y + h - (h * i) / segs;
    const yb = y + h - (h * (i + 1)) / segs;
    const wa = w0 + (w1 - w0) * (i / segs);
    const wb = w0 + (w1 - w0) * ((i + 1) / segs);
    lines.push(`M${x - wa} ${ya} L${x + wb} ${yb} M${x + wa} ${ya} L${x - wb} ${yb} M${x - wb} ${yb} L${x + wb} ${yb}`);
  }
  return (
    <g fill="none" stroke={stroke} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      <path d={lines.join(" ")} />
      <rect x={x - 26} y={y - 70} width={18} height={60} rx={4} />
      <rect x={x + 8} y={y - 70} width={18} height={60} rx={4} />
      <circle cx={x} cy={y - 88} r={8} fill={C.red} stroke="none" />
    </g>
  );
};

export const PhoneArt: React.FC<{ x: number; y: number; s?: number; stroke?: string; fill?: string }> = ({
  x,
  y,
  s = 1,
  stroke = C.cyan,
  fill = "none",
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={stroke} strokeWidth={4 / s} strokeLinejoin="round">
    <rect x={-45} y={-85} width={90} height={170} rx={16} />
    <line x1={-12} y1={-72} x2={12} y2={-72} strokeLinecap="round" />
    <circle cx={0} cy={68} r={6} />
  </g>
);

const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
  return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
};

/* ═════════════════ Shot 4: tower shouts, phone whispers (b5) ═════════════════ */
export const PowerDiagram: React.FC = () => {
  const f = useCurrentFrame();
  const towerX = 300;
  const towerY = 520;
  const phoneX = 780;
  const phoneY = 1120;
  const loud = cue("towerloud");
  const amp = interpolate(f, [loud - 4, loud + 6, loud + 40], [0.6, 1.25, 1], clampOpt);
  const towerWaves = [0, 1, 2, 3].map((k) => {
    const age = (f - beat("b5") + k * 12) % 48;
    const r = (40 + age * 7) * amp;
    const o = interpolate(age, [0, 8, 48], [0, 0.9, 0], clampOpt);
    return <path key={k} d={arcPath(towerX, towerY - 88, r, -0.9, 0.9)} stroke={C.amber} strokeWidth={6} fill="none" opacity={o} strokeLinecap="round" />;
  });
  const phoneWaves = [0, 1].map((k) => {
    const age = (f - cue("watt") + k * 15 + 300) % 30;
    const r = 30 + age * 1.4;
    const o = f < cue("watt") - 4 ? 0 : interpolate(age, [0, 6, 30], [0, 0.7, 0], clampOpt);
    return <path key={k} d={arcPath(phoneX, phoneY - 60, r, Math.PI + 0.7, Math.PI * 2 - 0.7)} stroke={C.cyan} strokeWidth={3} fill="none" opacity={o} strokeLinecap="round" />;
  });
  const downD = `M${towerX + 40} ${towerY - 60} C ${towerX + 320} ${towerY - 40}, ${phoneX + 40} ${phoneY - 420}, ${phoneX - 10} ${phoneY - 110}`;
  const upD = `M${phoneX - 70} ${phoneY - 40} C ${phoneX - 380} ${phoneY - 60}, ${towerX + 120} ${towerY + 260}, ${towerX + 30} ${towerY + 40}`;
  const down = evolvePath(ramp(f, cue("down"), 18), downD);
  // the phone keeps retrying after the first failure (keeps the panel alive)
  const retry = f > cue("uplink") + 34 ? ((f - cue("uplink") - 34) % 32) / 32 : null;
  const upP = retry === null ? Math.min(ramp(f, cue("uplink"), 22), 0.52) : Math.min(retry * 1.15, 0.52); // dies halfway
  const up = evolvePath(upP, upD);
  const upFade = interpolate(f, [cue("uplink") + 22, cue("uplink") + 40], [1, 0.35], clampOpt);
  const xMark = retry === null ? pop(f, cue("uplink") + 20) : retry > 0.45 ? 1 : 0.6;
  return (
    <AbsoluteFill>
      <GridBg />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {towerWaves}
        <TowerArt x={towerX} y={towerY} h={520} />
        <text x={towerX} y={towerY + 580} fill={C.dim} fontFamily={FONT.mono} fontSize={26} textAnchor="middle" letterSpacing="0.2em">
          TOWER
        </text>
        {phoneWaves}
        <PhoneArt x={phoneX} y={phoneY} s={0.8} />
        <text x={phoneX} y={phoneY + 120} fill={C.dim} fontFamily={FONT.mono} fontSize={26} textAnchor="middle" letterSpacing="0.2em">
          TUMHARA PHONE
        </text>
        <path d={downD} stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={down.strokeDasharray} strokeDashoffset={down.strokeDashoffset} />
        <path
          d={upD}
          stroke={C.red}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={up.strokeDasharray}
          strokeDashoffset={up.strokeDashoffset}
          opacity={upFade}
        />
        {xMark > 0 ? (
          <g transform={`translate(612 828) scale(${xMark})`} stroke={C.red} strokeWidth={10} strokeLinecap="round">
            <line x1={-22} y1={-22} x2={22} y2={22} />
            <line x1={22} y1={-22} x2={-22} y2={22} />
          </g>
        ) : null}
      </svg>
      <Chip text="0.2 WATT" at={cue("watt")} x={phoneX} y={phoneY + 190} tone="concept" size={50} />
      <Chip text="Aawaaz tum tak ✓" at={cue("down") + 10} x={760} y={560} tone="good" size={40} />
      <Chip text="Uplink" at={cue("uplink")} x={410} y={1000} tone="concept" size={48} />
    </AbsoluteFill>
  );
};

/* ═════════════════ Shot 5: the design question (b6) ═════════════════ */
/** "har pillar ke peeche call kategi": pillars slide through the card, a red drop mark flashes as each passes centre. */
const PillarStrip: React.FC<{ from: number; until: number }> = ({ from, until }) => {
  const f = useCurrentFrame();
  if (f < from || f > until) return null;
  const speed = 6;
  const gap = 150;
  const o = Math.min(1, (f - from) / 8) * Math.min(1, (until - f) / 8);
  const items: React.ReactNode[] = [];
  for (let k = 0; k < 9; k++) {
    const x = 900 - ((f - from) * speed - k * gap);
    if (x < -40 || x > 900) continue;
    const near = Math.abs(x - 450) < 40;
    items.push(
      <g key={k}>
        <rect x={x - 16} y={0} width={32} height={58} rx={4} fill="none" stroke={C.cyan} strokeWidth={4} />
        {near ? <text x={x} y={-6} textAnchor="middle" fill={C.red} fontFamily={FONT.chip} fontWeight={700} fontSize={42}>✕ drop</text> : null}
      </g>,
    );
  }
  return (
    <svg width={900} height={110} viewBox="0 -44 900 110" style={{ position: "absolute", left: 0, top: 172, opacity: o }}>
      <line x1={0} y1={60} x2={900} y2={60} stroke={C.stroke} strokeWidth={2} />
      {items}
    </svg>
  );
};

const OptionCard: React.FC<{ at: number; y: number; title: string; sub: string; ghostFrom?: number; strip?: [number, number] }> = ({ at, y, title, sub, ghostFrom, strip }) => {
  const f = useCurrentFrame();
  if (f < at - 3) {
    // dimmed preview so the screen is never just a title (dead-screen fix)
    if (ghostFrom === undefined || f < ghostFrom) return null;
    const g = ramp(f, ghostFrom, 10);
    return (
      <div style={{ position: "absolute", left: 90, top: y, opacity: 0.28 * g, transform: `translateY(${(1 - g) * 30}px)` }}>
        <HudPanel x={0} y={0} w={900} h={230}>
          <div style={{ position: "absolute", left: 40, top: 40, fontFamily: FONT.chip, fontWeight: 700, fontSize: 64, color: C.text }}>{title}</div>
        </HudPanel>
      </div>
    );
  }
  const p = pop(f, at - 3, 15);
  const x = pop(f, at + 12);
  return (
    <div style={{ position: "absolute", left: 90, top: y, transform: `translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 1.4) }}>
      <HudPanel x={0} y={0} w={900} h={strip ? 300 : 230} style={{ border: `2px solid rgba(240,80,110,${0.25 + 0.6 * x})` }}>
        <div style={{ position: "absolute", left: 40, top: 40, fontFamily: FONT.chip, fontWeight: 700, fontSize: 64, color: C.text, letterSpacing: "0.02em" }}>
          {title}
        </div>
        <div style={{ position: "absolute", left: 40, top: 132, fontFamily: FONT.ui, fontWeight: 500, fontSize: 36, color: C.dim }}>{sub}</div>
        {strip ? <PillarStrip from={strip[0]} until={strip[1]} /> : null}
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 64,
            width: 100,
            height: 100,
            borderRadius: 50,
            background: C.red,
            color: "#fff",
            fontFamily: FONT.ui,
            fontWeight: 800,
            fontSize: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${x})`,
          }}
        >
          ✕
        </div>
      </HudPanel>
    </div>
  );
};

export const DesignQuestion: React.FC = () => {
  const f = useCurrentFrame();
  const t = pop(f, cue("design") - 2, 16);
  return (
    <AbsoluteFill>
      <GridBg />
      <Kicker text="LET'S DESIGN" at={beat("b6")} until={beat("b7") + 6} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 400,
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 800,
          fontSize: 84,
          color: C.text,
          opacity: Math.min(1, t * 1.3),
          transform: `scale(${0.85 + 0.15 * t})`,
        }}
      >
        Call kab <span style={{ color: C.amber }}>kaatein?</span>
      </div>
      <OptionCard at={cue("opt1")} y={640} title="TURANT KAATO" sub="har pillar ke peeche drop" ghostFrom={cue("design") + 14} strip={[cue("opt1") + 12, cue("opt2") + 20]} />
      <OptionCard at={cue("opt2")} y={1000} title="KABHI MAT KAATO" sub="khaali line pe hello, hello…" ghostFrom={cue("design") + 22} />
    </AbsoluteFill>
  );
};

/* ═════════════════ Shot 6: counter + timer → radio link failure (b7) ═════════════════ */
const TICK = 5; // one sync check every 5 frames (visual pace, not the real 3GPP rate)
export const TimerPanel: React.FC = () => {
  const f = useCurrentFrame();
  const start = beat("b7") - 10;
  const cnt = cue("count");
  const tim = cue("timer");
  const rec = cue("recover");
  const fail = cue("fail");
  const recoverLen = 14;
  const restart = rec + recoverLen + 10; // ticks go bad again → timer restarts
  const isBad = (t: number) => t >= cnt && !(t >= rec && t < rec + recoverLen) && t < 1e9;
  // tick strip (last 16 ticks scroll left)
  const nowK = Math.floor((f - start) / TICK);
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const k = nowK - 15 + i;
    if (k < 0) continue;
    const t = start + k * TICK;
    const bad = isBad(t);
    const enter = i === 15 ? ramp(f, t, 4) : 1;
    ticks.push(
      <div
        key={k}
        style={{
          width: 40,
          height: 64,
          borderRadius: 8,
          background: bad ? C.red : C.green,
          opacity: (f >= fail ? 0.35 : 0.9) * enter,
          transform: `scaleY(${0.4 + 0.6 * enter})`,
        }}
      />,
    );
  }
  // consecutive-bad counter (cap 10)
  let consec = 0;
  for (let t = start + nowK * TICK; t >= start && isBad(t); t -= TICK) consec++;
  const N = 10;
  const shown = Math.min(N, consec);
  // timer ring
  const D2 = fail - restart; // the run that completes; the first run fills at the same speed
  const pausedAt = (rec - tim) / D2;
  let ring = 0;
  if (f >= tim && f < rec) ring = (f - tim) / D2;
  else if (f >= rec && f < restart) ring = pausedAt * (1 - ramp(f, rec + 2, 10)); // stopped & reset
  else if (f >= restart) ring = interpolate(f, [restart, fail], [0, 1], clampOpt);
  const failP = pop(f, fail);
  const borderCol = f >= fail ? C.red : C.stroke;
  const R = 150;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <GridBg />
      <HudPanel title="PHONE  ↔  TOWER   ·   SYNC CHECK" x={70} y={330} w={940} h={980} style={{ border: `2px solid ${borderCol}` }}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 80, display: "flex", gap: 14, justifyContent: "flex-end", height: 70, alignItems: "center" }}>
          {ticks}
        </div>
        <div style={{ position: "absolute", left: 34, top: 175, fontFamily: FONT.mono, fontSize: 30, color: consec > 0 ? C.red : C.green, letterSpacing: "0.08em" }}>
          {consec > 0 ? `OUT OF SYNC  ${shown} / ${N}` : "IN SYNC ✓"}
        </div>
        <svg width={940} height={980} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={470} cy={560} r={R} stroke="rgba(150,190,255,0.18)" strokeWidth={22} fill="none" />
          <circle
            cx={470}
            cy={560}
            r={R}
            opacity={ring > 0.004 ? 1 : 0}
            stroke={f >= fail ? C.red : C.amber}
            strokeWidth={22}
            fill="none"
            strokeDasharray={`${circ * ring} ${circ}`}
            transform={`rotate(-90 470 560)`}
            strokeLinecap="round"
          />
          <text x={470} y={548} textAnchor="middle" fill={C.text} fontFamily={FONT.mono} fontSize={58} fontWeight={700}>
            {f >= tim ? `${(ring * 1.5).toFixed(1)}s` : "--"}
          </text>
          <text x={470} y={600} textAnchor="middle" fill={C.dim} fontFamily={FONT.mono} fontSize={24} letterSpacing="0.25em">
            TIMER
          </text>
        </svg>
        {f >= rec && f < rec + 30 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", fontFamily: FONT.chip, fontWeight: 700, fontSize: 46, color: C.green, opacity: windowed(f, rec, rec + 30) }}>
            SIGNAL LAUTA · TIMER RUKA
          </div>
        ) : null}
      </HudPanel>
      {f >= fail ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1210,
            transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * failP})`,
            background: C.red,
            color: "#fff",
            fontFamily: FONT.chip,
            fontWeight: 700,
            fontSize: 70,
            padding: "12px 40px",
            borderRadius: 14,
            letterSpacing: "0.04em",
          }}
        >
          LINK FAILED
        </div>
      ) : null}
      {[0, 1, 2].map((k) => (
        <Bubble key={k} text="hello?" at={cue("hello2") + k * 20} until={cue("count") - 6} x={250 + k * 280} y={1440 - k * 30} size={36} tail="left" />
      ))}
      <Chip text="📵 Phone rakh diya" at={cue("hello2") + 78} until={cue("count") - 2} x={540} y={1180} tone="neutral" size={42} />
    </AbsoluteFill>
  );
};
