import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/lift-call-drop/words.json";
import { loadCineFonts } from "../kit/cine/fonts";
import { StoryPanel } from "../kit/cine/StoryPanel";
import { project } from "../kit/cine/three";
import { keyframes, windowed } from "../kit/cine/timing";
import { C, FONT } from "../kit/cine/tokens";
import { Bubble, Chip, CineHeader, Kicker, Shot, TermCard } from "../kit/cine/ui";
import { beat, cue, DURATION } from "./lift-call-drop/cues";
import { DesignQuestion, PowerDiagram, TimerPanel } from "./lift-call-drop/Diagrams";
import { CAR_TOP, ExteriorScene, exteriorAnchor, shaftPose, ShaftScene } from "./lift-call-drop/World";

loadCineFonts();
export { DURATION };

const D = "lift-call-drop/";
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ───────────── Signal meter (Version B progress meter), top-right under the watermark ───────────── */
const SignalMeter: React.FC = () => {
  const f = useCurrentFrame();
  const visible = windowed(f, 0, DURATION + 10, 1, 10);
  if (visible <= 0.01) return null;
  const failFrom = cue("fail");
  const failTo = cue("doorsopen");
  const dbm = keyframes(f, [
    [0, -85],
    [70, -92],
    [cue("floor3"), -108],
    [cue("cut"), -118],
    [cue("count"), -118],
    [cue("timer"), -121],
    [cue("doorsopen"), -121],
    [cue("doorsopen") + 12, -95],
  ]);
  const failed = f >= failFrom && f < failTo;
  const bars = dbm >= -90 ? 5 : dbm >= -100 ? 4 : dbm >= -105 ? 3 : dbm >= -110 ? 2 : dbm >= -115 ? 1 : 0;
  const col = failed || dbm < -112 ? C.red : dbm < -100 ? C.amber : C.green;
  const shake = failed ? Math.sin(f * 1.7) * 2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        top: 142,
        width: 296,
        height: 74,
        opacity: Math.min(1, visible),
        transform: `translateX(${shake}px)`,
        background: "rgba(8,17,31,0.72)",
        border: `1.5px solid ${failed ? C.red : C.stroke}`,
        borderRadius: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 18px",
        boxSizing: "border-box",
      }}
    >
      <div>
        <div style={{ fontFamily: FONT.mono, fontSize: 15, letterSpacing: "0.22em", color: C.dim }}>SIGNAL</div>
        <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, color: col }}>{failed ? "LINK ✕" : `${Math.round(dbm)} dBm`}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 44 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: 10,
              height: 12 + i * 8,
              borderRadius: 3,
              background: i < bars && !failed ? col : "rgba(150,190,255,0.18)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* ───────────── Floor display drawn over the lift still (image px) ───────────── */
const FloorDisplay: React.FC<{ fixed?: number }> = ({ fixed }) => {
  const f = useCurrentFrame();
  const n = fixed ?? (f < beat("b1") + 70 ? 1 : f < cue("floor3") ? 2 : 3);
  const flash = f >= cue("floor3") && f < cue("floor3") + 12 ? 1.6 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 630,
        top: 352,
        width: 278,
        height: 97,
        background: "#141820",
        border: "3px solid #0B0E14",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT.mono,
        fontWeight: 800,
        fontSize: 74,
        color: C.amber,
        textShadow: `0 0 ${12 * flash}px rgba(245,197,66,0.9)`,
      }}
    >
      ▲ {n}
    </div>
  );
};

/* ───────────── chips pinned to 3D points ───────────── */
const Pinned3D: React.FC<{ text: string; at: number; until?: number; anchor: (f: number) => { x: number; y: number }; tone?: "neutral" | "good" | "bad" | "concept"; dy?: number; size?: number }> = ({
  text,
  at,
  until,
  anchor,
  tone,
  dy = 0,
  size,
}) => {
  const f = useCurrentFrame();
  const p = anchor(f);
  return <Chip text={text} at={at} until={until} x={p.x} y={p.y + dy} tone={tone} size={size} />;
};

/* ───────────── frame-0 hook headline (also on the final loop frames) ───────────── */
const HookTitle: React.FC<{ always?: boolean }> = ({ always }) => {
  const f = useCurrentFrame();
  const o = always || f < 60 ? 1 : windowed(f, 0, 72, 1, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, opacity: o }}>
      <div style={{ margin: "0 60px", padding: "26px 30px 30px", borderRadius: 24, background: "rgba(8,17,31,0.74)", textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 92, lineHeight: 1.06, color: C.text }}>
        Call katti nahi,
        <br />
        <span style={{ color: C.amber }}>kaati jaati hai</span>
      </div>
    </div>
  );
};

/* ───────────── audio: music ducks under speech ───────────── */
const speech: [number, number][] = (words as { s: number; e: number }[]).map((w) => [w.s, w.e]);
const speakingAt = (t: number) => speech.some(([s, e]) => t >= s - 0.25 && t <= e + 0.35);
// Sparse by design (user rule): whooshes on big moves, a few pops, one riser + impact.
const LOOP_AT = DURATION - 14; // last ~0.5 s = the frame-0 shot, so the reel loops
const SFX: { src: string; at: number; vol: number }[] = [
  { src: "sfx/click-ui.mp3", at: cue("kaata") - 2, vol: 0.4 }, // wave bounce on "kaata"
  { src: D + "ding.wav", at: beat("b1") + 4, vol: 0.28 },
  { src: "sfx/whoosh-swoosh.mp3", at: beat("b2") - 8, vol: 0.3 },
  { src: "sfx/tech-slide.mp3", at: cue("faraday") - 4, vol: 0.26 },
  { src: "sfx/swoosh-soft.mp3", at: beat("b6") - 6, vol: 0.26 },
  { src: D + "denied.wav", at: cue("fail"), vol: 0.45 },
  { src: "sfx/tech-slide.mp3", at: cue("rlf") - 4, vol: 0.26 },
  { src: "sfx/riser-short.mp3", at: cue("doorsopen") - 75, vol: 0.2 },
  { src: D + "ding.wav", at: cue("doorsopen"), vol: 0.32 },
];

const AudioMix: React.FC = () => (
  <>
    <Audio src={staticFile(D + "voiceover.mp3")} />
    <Audio
      src={staticFile(D + "music.mp3")}
      volume={(f) => {
        const base = speakingAt(f / 30) ? 0.065 : 0.11; // ~4 dB under the first mix (user: music slightly lower)
        const fadeIn = interpolate(f, [0, 20], [0, 1], clampOpt);
        const fadeOut = interpolate(f, [DURATION - 40, DURATION], [1, 0], clampOpt);
        return base * fadeIn * fadeOut;
      }}
    />
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={90} layout="none">
        <Audio src={staticFile(s.src)} volume={s.vol} />
      </Sequence>
    ))}
  </>
);

/* ═════════════════════════════ Reel ═════════════════════════════ */
export const LiftCallDropReel: React.FC = () => {
  const L = (n: string) => `${D}story/${n}.png`;
  return (
    <AbsoluteFill style={{ background: C.baseDeep }}>
      {/* 0 · frame 0: waves bounce off the steel car (3D, moving) + big hook headline */}
      <Shot from={0} to={beat("b1")} inFx="cut">
        <ShaftScene part={1} hook />
        <HookTitle />
        <Chip text="Signal atka" at={cue("kaata")} x={820} y={760} tone="bad" size={42} />
      </Shot>

      {/* 1 · the story in the lift (2D, after the hook) */}
      <Shot from={beat("b1")} to={beat("b2")} outFx="push">
        <StoryPanel
          from={beat("b1")}
          to={beat("b2")}
          poses={[
            { src: L("L1"), at: 0 },
            { src: L("L2"), at: cue("hello") },
            { src: L("L3"), at: cue("cut") },
          ]}
          cam={[
            [beat("b1"), 1.0, 768, 1376],
            [cue("cut"), 1.12, 768, 1250],
            [cue("twosec"), 1.2, 830, 1300],
            [beat("b2") + 6, 2.3, 886, 1314],
          ]}
          imageLayer={<FloorDisplay />}
        />
        <Chip text="Shaam · 6:40 PM" at={beat("b1") + 6} until={cue("twosec")} x={60} y={260} tone="concept" size={38} anchor="left" />
        <Bubble text="Hello? Hello?" at={cue("hello")} until={cue("cut") + 6} x={720} y={520} size={46} />
        <Chip text="Call ended" at={cue("cut")} until={cue("twosec") + 10} x={540} y={1260} tone="bad" size={56} />
        <Chip text="2 second ki jung" at={cue("twosec")} x={540} y={420} tone="concept" size={60} />
      </Shot>

      {/* 2 · exterior: tower, rings, the hard question (3D) */}
      <Shot from={beat("b2")} to={beat("b3")} inFx="push">
        <ExteriorScene />
        <Pinned3D
          text="Tower"
          at={cue("tower")}
          until={beat("b3")}
          anchor={(f) => {
            const a = exteriorAnchor(f, "tower");
            return project(a.pose, a.p);
          }}
          dy={-40}
        />
        <Kicker text="THE HARD QUESTION" at={cue("question") - 30} until={beat("b3") + 6} />
        <Bubble text="Tum chup ho, ya gaayab?" at={cue("question")} until={beat("b3") + 4} x={540} y={1340} size={54} tail="none" />
      </Shot>

      {/* 3 · steel box: Faraday cage (3D) */}
      <Shot from={beat("b3")} to={beat("b5")}>
        <ShaftScene part={1} />
        <Pinned3D text="Steel ka dabba" at={cue("steel")} until={beat("b5")} anchor={(f) => project(shaftPose(f), CAR_TOP)} dy={-30} />
        <Chip text="Signal atka" at={cue("bounce")} until={cue("faraday") - 6} x={820} y={700} tone="bad" size={42} />
      </Shot>

      {/* 4 · tower shouts, phone whispers (diagram) */}
      <Shot from={beat("b5")} to={beat("b6")}>
        <PowerDiagram />
      </Shot>

      {/* 5 · call kab kaatein? (diagram) */}
      <Shot from={beat("b6")} to={beat("b7")}>
        <DesignQuestion />
      </Shot>

      {/* 6 · counter + timer → radio link failure (HUD) */}
      <Shot from={beat("b7")} to={beat("b8")}>
        <TimerPanel />
      </Shot>

      {/* 7 · doors open, call survives (3D) */}
      <Shot from={beat("b8")} to={LOOP_AT} T={20} outFx="cut">
        <ShaftScene part={2} />
        <Pinned3D text="Re-establishment" at={cue("reconnect")} until={cue("saved") - 4} anchor={(f) => project(shaftPose(f), CAR_TOP)} dy={-30} tone="concept" />
        <Chip text="Call connected" at={cue("saved")} x={540} y={1260} tone="good" size={56} />
      </Shot>

      {/* loop: the last ~0.5 s is the frame-0 shot, so the reel restarts seamlessly */}
      <Shot from={LOOP_AT} to={DURATION} inFx="cut" outFx="cut">
        <ShaftScene part={1} hook />
        <HookTitle always />
      </Shot>

      {/* term cards (the three spoken terms) */}
      <TermCard term="Faraday cage" sub="metal ka dabba, signal bahar" at={cue("faraday")} y={1280} hold={44} />
      <TermCard term="Radio link failure" sub="counter + timer = call drop" at={cue("rlf")} y={890} hold={44} />

      <SignalMeter />
      <CineHeader series="HOW IT WORKS" />
      <AudioMix />
    </AbsoluteFill>
  );
};

/* ───────────── Cover (still): hook frame + question in the top third ───────────── */
export const LiftCallDropCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.baseDeep }}>
    <StoryPanel from={0} to={1} poses={[{ src: `${D}story/L2.png`, at: 0 }]} cam={[[0, 1.08, 768, 1250]]} imageLayer={<FloorDisplay fixed={3} />} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,17,31,0.9) 0%, rgba(8,17,31,0.55) 34%, rgba(8,17,31,0) 52%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 118, lineHeight: 1.04, color: C.text, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
      Lift mein call
      <br />
      kyun <span style={{ color: C.amber }}>katti</span> hai?
    </div>
    <CineHeader series="HOW IT WORKS" />
  </AbsoluteFill>
);
