import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import words from "../../public/delhi-fog-landing/words.json";
import { loadCineFonts } from "../kit/cine/fonts";
import { StoryPanel } from "../kit/cine/StoryPanel";
import { project } from "../kit/cine/three";
import { pop, windowed } from "../kit/cine/timing";
import { C, FONT } from "../kit/cine/tokens";
import { Bubble, Chip, CineHeader, HudPanel, Kicker, Shot, SignOff, TermCard } from "../kit/cine/ui";
import { beat, cue, DURATION } from "./delhi-fog-landing/cues";
import { AutopilotVote, IlsHud, ThreeKeys } from "./delhi-fog-landing/FogDiagrams";
import { ApproachScene, approachPose, HoldingScene, HookScene, planeTop } from "./delhi-fog-landing/FogWorld";

loadCineFonts();
export { DURATION };

const D = "delhi-fog-landing/";
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const S = (n: string) => `${D}story/${n}.png`;
const AP_END = cue("three") - 20; // the 3D approach hands over to the autopilot diagram just before "do-teen autopilot"

/* frame-0 hook headline: big, readable muted, ~2.6 s */
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  const o = f < 70 ? 1 : windowed(f, 0, 80, 1, 10); // fully visible on frame 0 (the scroll-stopping frame)
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, opacity: o }}>
      <div
        style={{
          margin: "0 60px",
          padding: "26px 30px 30px",
          borderRadius: 24,
          background: "rgba(8,17,31,0.72)",
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 800,
          fontSize: 92,
          lineHeight: 1.06,
          color: C.text,
        }}
      >
        Pilot ko runway
        <br />
        <span style={{ color: C.amber }}>dikh hi nahi raha</span>
      </div>
    </div>
  );
};

/* small persistent visibility tag under the watermark (shots 1–4) */
const VisTag: React.FC = () => {
  const f = useCurrentFrame();
  const o = windowed(f, cue("vis50"), AP_END + 6, 8, 10);
  if (o <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        top: 142,
        width: 296,
        height: 74,
        opacity: o,
        background: "rgba(8,17,31,0.72)",
        border: `1.5px solid ${C.stroke}`,
        borderRadius: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 18px",
        boxSizing: "border-box",
      }}
    >
      <div>
        <div style={{ fontFamily: FONT.mono, fontSize: 15, letterSpacing: "0.22em", color: C.dim }}>VISIBILITY</div>
        <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 28, color: C.amber }}>50 m</div>
      </div>
      <div style={{ fontFamily: FONT.mono, fontSize: 34, color: C.dim }}>≋≋</div>
    </div>
  );
};

const Pinned: React.FC<{ text: string; at: number; until?: number; tone?: "neutral" | "good" | "bad" | "concept"; size?: number; dy?: number }> = ({ text, at, until, tone, size, dy = -40 }) => {
  const f = useCurrentFrame();
  const p = project(approachPose(f), planeTop(f));
  return <Chip text={text} at={at} until={until} x={p.x} y={p.y + dy} tone={tone} size={size} />;
};

/* dilemma option cards */
const Option: React.FC<{ at: number; x: number; title: string; sub: string }> = ({ at, x, title, sub }) => {
  const f = useCurrentFrame();
  if (f < at - 3) return null;
  const p = pop(f, at - 3, 14);
  return (
    <div style={{ position: "absolute", left: x, top: 1060, transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.4), transformOrigin: "center" }}>
      <HudPanel x={0} y={0} w={420} h={200} style={{ border: `2px solid ${C.amber}` }}>
        <div style={{ position: "absolute", top: 34, left: 0, right: 0, textAlign: "center", fontFamily: FONT.chip, fontWeight: 700, fontSize: 52, color: C.text }}>{title}</div>
        <div style={{ position: "absolute", top: 112, left: 0, right: 0, textAlign: "center", fontFamily: FONT.ui, fontWeight: 500, fontSize: 28, color: C.dim }}>{sub}</div>
      </HudPanel>
    </div>
  );
};

/* ───────────── audio ───────────── */
const speech: [number, number][] = (words as { s: number; e: number }[]).map((w) => [w.s, w.e]);
const speakingAt = (t: number) => speech.some(([s, e]) => t >= s - 0.25 && t <= e + 0.35);
// Sparse by design (user rule): whooshes on big moves, a few pops, one riser + impact.
const SFX: { src: string; at: number; vol: number }[] = [
  { src: "sfx/whoosh-cinematic.mp3", at: 62, vol: 0.35 }, // plane bursts out of the fog
  { src: "sfx/whoosh-swoosh.mp3", at: beat("b2") - 8, vol: 0.3 },
  { src: "sfx/tech-slide.mp3", at: cue("ils") - 4, vol: 0.26 },
  { src: "sfx/swoosh-soft.mp3", at: AP_END - 6, vol: 0.26 },
  { src: "sfx/tech-slide.mp3", at: cue("failop") - 4, vol: 0.26 },
  { src: "sfx/riser-short.mp3", at: beat("b5") - 70, vol: 0.22 },
  { src: "sfx/impact-zoom.mp3", at: beat("b5"), vol: 0.3 },
  { src: D + "denied.wav", at: cue("divert"), vol: 0.4 },
  { src: "sfx/pop-hard.mp3", at: cue("fine"), vol: 0.28 },
  { src: "sfx/swoosh-soft.mp3", at: beat("b7") - 6, vol: 0.26 },
  { src: "sfx/swoosh-soft.mp3", at: beat("sign") - 6, vol: 0.26 },
];
const AudioMix: React.FC = () => (
  <>
    <Audio src={staticFile(D + "voiceover.mp3")} />
    <Audio
      src={staticFile(D + "music.mp3")}
      volume={(f) => {
        const base = speakingAt(f / 30) ? 0.065 : 0.11;
        return base * interpolate(f, [0, 20], [0, 1], clampOpt) * interpolate(f, [DURATION - 40, DURATION], [1, 0], clampOpt);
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
export const FogLandingReel: React.FC = () => (
  <AbsoluteFill style={{ background: C.baseDeep }}>
    {/* 1a · frame 0: plane emerges from the fog at the runway (3D, moving) + big hook text */}
    <Shot from={0} to={cue("diverted") - 8} inFx="cut">
      <HookScene />
      <HookTitle />
      <Chip text="Visibility 50 m" at={cue("vis50")} until={cue("diverted") - 8} x={540} y={1300} tone="concept" size={50} />
    </Shot>

    {/* 1b · the diverted flight (2D story, after the hook) */}
    <Shot from={cue("diverted") - 8} to={cue("same") - 4}>
      <StoryPanel from={cue("diverted") - 8} to={cue("same") - 4} poses={[{ src: S("F2"), at: cue("diverted") - 8 }]} focus={[900, 1300]} zoom={[1.04, 1.1]} />
      <Chip text="Peeche wali flight → Jaipur" at={cue("diverted")} x={540} y={1290} tone="bad" size={48} />
    </Shot>

    {/* 1c · same fog, same runway → push into the approach */}
    <Shot from={cue("same") - 4} to={beat("b2")} outFx="push">
      <HookScene />
      <Chip text="Same fog · Same runway" at={cue("same")} x={540} y={420} tone="neutral" size={52} />
      <Bubble text="Kyun?" at={cue("kyun")} x={540} y={1300} size={72} tail="none" />
    </Shot>

    {/* 2–4 · 3D approach through the fog: beams appear, x-ray view, autoland */}
    <Shot from={beat("b2")} to={AP_END} inFx="push">
      <ApproachScene />
      <Kicker text="THE HARD QUESTION" at={beat("b2")} until={beat("b3") + 10} />
      <Chip text="Runway khud batata hai" at={cue("runway")} until={beat("b3") + 10} x={540} y={420} tone="concept" size={48} />
      <Chip text="2 radio beams" at={cue("beams")} until={cue("lr") - 4} x={540} y={420} tone="concept" size={50} />
      <Chip text="◀ Left" at={cue("lr")} until={cue("slope") + 20} x={300} y={420} tone="neutral" size={48} />
      <Chip text="Right ▶" at={cue("lr") + 6} until={cue("slope") + 20} x={780} y={420} tone="neutral" size={48} />
      <Chip text="3° dhalaan" at={cue("slope")} until={cue("centre") - 30} x={540} y={420} tone="concept" size={50} />
      <IlsHud />
      <Chip text="CAT IIIB · 50 m" at={cue("cat3b")} until={AP_END} x={540} y={330} tone="concept" size={50} />
      <Pinned text="Autoland" at={cue("autoland")} until={cue("rollout") - 4} tone="concept" size={44} />
      <Chip text="Naak upar" at={cue("flare")} until={cue("rollout") - 4} x={540} y={1250} tone="neutral" size={44} />
      <Chip text="Centre line ✓" at={cue("rollout")} until={AP_END} x={540} y={1250} tone="good" size={48} />
    </Shot>

    {/* 4b · three autopilots (diagram) */}
    <Shot from={AP_END} to={beat("b5")}>
      <AutopilotVote />
    </Shot>

    {/* 5 · the three keys + DGCA (diagram) */}
    <Shot from={beat("b5")} to={beat("b6")}>
      <ThreeKeys />
    </Shot>

    {/* 6 · callback at Jaipur arrivals (2D story) */}
    <Shot from={beat("b6")} to={beat("b7")}>
      <StoryPanel from={beat("b6")} to={beat("b7")} poses={[{ src: S("F3"), at: beat("b6") }]} focus={[768, 1250]} zoom={[1.0, 1.08]} />
      <Chip text="Jaipur arrivals" at={beat("b6") + 6} until={beat("b7")} x={60} y={260} tone="concept" size={38} anchor="left" />
      <Chip text="3 mein se 1 chaabi gaayab" at={cue("missing")} x={540} y={1330} tone="bad" size={48} />
    </Shot>

    {/* 7 · dilemma: flights holding above the fog (3D) */}
    <Shot from={beat("b7")} to={beat("sign")}>
      <HoldingScene />
      <Chip text="Airport tumhara" at={cue("yours")} x={540} y={330} tone="concept" size={52} />
      <Chip text="20 flights hawa mein" at={cue("twenty")} x={540} y={440} tone="neutral" size={48} />
      <Chip text="Fuel ↓" at={cue("fuel")} x={540} y={960} tone="bad" size={52} />
      <Option at={cue("queue")} x={80} title="LINE MEIN RAKHO" sub="sabko wait" />
      <Option at={cue("jaipur")} x={580} title="JAIPUR BHEJO" sub="non-CAT III abhi divert" />
      <Bubble text="Comment mein batao" at={cue("comment")} x={540} y={1360} size={48} tail="none" />
    </Shot>

    {/* 8 · loop back to the opening frame + sign-off */}
    <Shot from={beat("sign")} to={DURATION} outFx="cut">
      <HookScene freezeAt={12} />
      <SignOff line1="This is 60SecStack." line2="The tech behind everyday things." at={cue("brand")} />
    </Shot>

    <TermCard term="ILS" sub="Instrument Landing System" at={cue("ils")} y={330} hold={44} />
    <TermCard term="Fail-operational" sub="ek fail, landing phir bhi poori" at={cue("failop")} y={1300} hold={44} />

    <VisTag />
    <CineHeader series="HOW IT WORKS" />
    <AudioMix />
  </AbsoluteFill>
);

/* ───────────── Cover ───────────── */
export const FogLandingCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.baseDeep }}>
    <StoryPanel from={0} to={1} poses={[{ src: S("F2"), at: 0 }]} cam={[[0, 1.06, 900, 1300]]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,17,31,0.9) 0%, rgba(8,17,31,0.55) 34%, rgba(8,17,31,0) 52%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 112, lineHeight: 1.04, color: C.text, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
      Fog mein plane
      <br />
      <span style={{ color: C.amber }}>bina dekhe</span> kaise utra?
    </div>
    <CineHeader series="HOW IT WORKS" />
  </AbsoluteFill>
);
