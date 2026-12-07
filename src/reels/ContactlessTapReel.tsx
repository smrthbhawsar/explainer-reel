import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadCineFonts } from "../kit/cine/fonts";
import { StoryPanel } from "../kit/cine/StoryPanel";
import { project, V3 } from "../kit/cine/three";
import { ramp } from "../kit/cine/timing";
import { C, FONT } from "../kit/cine/tokens";
import { Bubble, Chip, ChipTone, CineHeader, Kicker, Shot, TermCard } from "../kit/cine/ui";
import { beat, cue, DURATION, LOOP_AT } from "./contactless-tap/cues";
import { ChallengePanel, LockFinale, LockMeter, MoneyTrail, ShareLine } from "./contactless-tap/Diagrams";
import {
  collisionPose,
  CollisionScene,
  HookScene,
  POS_SCREEN,
  READER,
  RULER_TOP,
  xrayCardPos,
  xrayPose,
  XrayScene,
} from "./contactless-tap/World";

loadCineFonts();
export { DURATION };

const D = "contactless-tap/";
const S = (n: string) => `${D}story/${n}.png`;
const HOOK_END = cue("metro") - 6; // the 3D tap holds until the metro still

/* ───────────── frame-0 hook headline (also on the loop frames) ───────────── */
const HookTitle: React.FC<{ always?: boolean }> = ({ always }) => {
  const f = useCurrentFrame();
  const o = always ? 1 : 1 - ramp(f, HOOK_END - 8, 8);
  const l2 = always ? 1 : ramp(f, 40, 8);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, opacity: o }}>
      <div style={{ margin: "0 60px", padding: "26px 30px 30px", borderRadius: 24, background: "rgba(8,17,31,0.76)", textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 96, lineHeight: 1.06, color: C.text }}>
        Bina PIN · ₹5,000
        <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 12}px)`, color: C.amber, fontSize: 84, marginTop: 6 }}>toh chor kyun nahi?</div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 30px", borderRadius: 999, background: "rgba(8,17,31,0.82)", border: `3px solid ${C.cyan}`, boxShadow: "0 0 28px rgba(79,227,240,0.35)", fontFamily: FONT.chip, fontWeight: 700, fontSize: 64, letterSpacing: "0.06em", color: C.cyan }}>
          <svg width={44} height={44} viewBox="0 0 44 44">
            {[8, 15, 22].map((r) => (
              <path key={r} d={`M ${10 + r * 0.55} ${22 - r * 0.8} A ${r} ${r} 0 0 1 ${10 + r * 0.55} ${22 + r * 0.8}`} fill="none" stroke={C.cyan} strokeWidth={4.5} strokeLinecap="round" />
            ))}
          </svg>
          TAP TO PAY
        </div>
      </div>
    </div>
  );
};

/* ───────────── chips pinned to 3D points ───────────── */
const Pinned3D: React.FC<{
  text: string;
  at: number;
  until?: number;
  anchor: (f: number) => { x: number; y: number };
  tone?: ChipTone;
  dx?: number;
  dy?: number;
  size?: number;
}> = ({ text, at, until, anchor, tone, dx = 0, dy = 0, size }) => {
  const f = useCurrentFrame();
  const p = anchor(f);
  return <Chip text={text} at={at} until={until} x={p.x + dx} y={p.y + dy} tone={tone} size={size} />;
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/* ───────────── audio: VO + sparse SFX, no music bed (user, 2026-12-07) ───────────── */
// Sparse by design: 2 whooshes, 4 lock latches, 2 denied, one riser + impact.
const SFX: { src: string; at: number; vol: number }[] = [
  { src: D + "beep.wav", at: 15, vol: 0.35 },
  { src: "sfx/whoosh-swoosh.mp3", at: beat("b2") - 8, vol: 0.28 },
  { src: "sfx/click-latch.mp3", at: cue("lock1"), vol: 0.3 },
  { src: "sfx/tech-slide.mp3", at: cue("term1") - 4, vol: 0.24 },
  { src: "sfx/click-latch.mp3", at: cue("lock2"), vol: 0.3 },
  { src: "sfx/tech-slide.mp3", at: cue("term2") - 4, vol: 0.24 },
  { src: D + "denied.wav", at: cue("declined"), vol: 0.4 },
  { src: "sfx/click-latch.mp3", at: cue("lock3"), vol: 0.3 },
  { src: "sfx/swoosh-soft.mp3", at: beat("b4") - 6, vol: 0.26 },
  { src: D + "denied.wav", at: cue("oneCard"), vol: 0.4 },
  { src: "sfx/click-latch.mp3", at: cue("lock4"), vol: 0.3 },
  { src: "sfx/riser-short.mp3", at: cue("otp") - 70, vol: 0.2 },
  { src: "sfx/impact-zoom.mp3", at: cue("otp"), vol: 0.3 },
];

const AudioMix: React.FC = () => (
  <>
    <Audio src={staticFile(D + "voiceover.mp3")} />
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={90} layout="none">
        <Audio src={staticFile(s.src)} volume={s.vol} />
      </Sequence>
    ))}
  </>
);

/* ═════════════════════════════ Reel ═════════════════════════════ */
export const ContactlessTapReel: React.FC = () => (
  <AbsoluteFill style={{ background: C.baseDeep }}>
    {/* 0 · frame 0: the card taps and is approved in 0.5 s (3D, moving) + hook headline */}
    <Shot from={0} to={HOOK_END} inFx="cut">
      <HookScene />
      <HookTitle />
      <Chip text="PIN ✕" at={cue("nopin")} until={HOOK_END} x={250} y={820} tone="bad" size={50} />
      <Chip text="₹4,999 · approved · 0.5 s" at={cue("fivek")} until={HOOK_END} x={600} y={1360} tone="good" size={50} />
    </Shot>

    {/* 1 · the metro pocket (2D story) */}
    <Shot from={HOOK_END} to={beat("b2")} outFx="push">
      <StoryPanel
        from={HOOK_END}
        to={beat("b2")}
        poses={[
          { src: S("M1"), at: 0 },
          { src: S("M2"), at: cue("wait") },
        ]}
        cam={[
          [HOOK_END, 1.0, 768, 1376],
          [cue("pocket"), 1.38, 820, 1600],
          [cue("wait") - 2, 1.42, 830, 1590],
          [cue("wait") + 8, 1.16, 820, 1320],
          [cue("locks"), 1.2, 830, 1330],
          [beat("b2") + 6, 1.5, 700, 1600],
        ]}
      />
      <Chip text="Metro · rush hour" at={cue("metro")} until={cue("wait")} x={60} y={260} tone="concept" size={40} anchor="left" />
      <Chip text="Jeb pe machine?" at={cue("pocket")} until={cue("wait") + 4} x={540} y={1300} tone="bad" size={54} />
      <Kicker text="PAR RUKO" at={cue("wait")} until={beat("b2") + 6} y={260} />
      <Chip text="4 taale" at={cue("locks")} until={beat("b2") + 4} x={540} y={1300} tone="concept" size={60} />
    </Shot>

    {/* 2 · X-ray card in the 4 cm field (3D) */}
    <Shot from={beat("b2")} to={beat("b3")} inFx="push">
      <XrayScene />
      <Kicker text="TAALA 1 · 4 CM" at={beat("b2") + 2} until={beat("b3") + 6} />
      <Chip text="No battery · no switch" at={cue("nobattery")} until={cue("coil") - 2} x={540} y={1300} tone="neutral" size={50} />
      <Chip text="Copper coil · antenna" at={cue("coil") + 6} until={cue("field") - 2} x={540} y={1300} tone="concept" size={52} />
      <Pinned3D text="13.56 MHz field" at={cue("field")} until={cue("chipon") - 2} anchor={(f) => project(xrayPose(f), READER)} dy={120} />
      <Pinned3D text="Chip ON" at={cue("chipon")} until={cue("term1") - 6} anchor={(f) => project(xrayPose(f), add(xrayCardPos(f), [-2.5, 0.2, -0.4]))} dy={-80} tone="good" />
      <Pinned3D text="4 CM" at={cue("fourcm")} until={beat("b3")} anchor={(f) => project(xrayPose(f), RULER_TOP)} dy={-60} tone="concept" size={60} />
      <Chip text="Jeb se chipkao" at={cue("stick")} until={beat("b3")} x={540} y={1360} tone="bad" size={54} />
    </Shot>

    {/* 3 · challenge → response (diagram) */}
    <Shot from={beat("b3")} to={beat("b4")}>
      <ChallengePanel />
      <Kicker text="TAALA 2 · ONE-TIME CODE" at={beat("b3") + 2} until={beat("b4") + 6} />
    </Shot>

    {/* 4 · two cards in a wallet → collision (3D) */}
    <Shot from={beat("b4")} to={beat("b5")}>
      <CollisionScene />
      <Kicker text="TAALA 3 · SABSE MAZEDAAR" at={beat("b4") + 2} until={beat("b5") + 6} />
      <Chip text="Wallet · 2 tap cards" at={cue("wallet")} until={cue("bothwake") - 2} x={540} y={1360} tone="neutral" size={50} />
      <Chip text="Dono jaag gaye" at={cue("bothwake")} until={cue("oneCard") - 4} x={540} y={1360} tone="concept" size={50} />
      <Pinned3D text="Present one card" at={cue("oneCard")} until={cue("collision") - 2} anchor={(f) => project(collisionPose(f), POS_SCREEN)} dy={-150} tone="bad" size={52} />
      <Chip text="Card collision" at={cue("collision")} until={beat("b5")} x={540} y={1360} tone="concept" size={62} />
    </Shot>

    {/* 5 · the money trail + RBI cap (diagram) */}
    <Shot from={beat("b5")} to={beat("b6")}>
      <MoneyTrail />
      <Kicker text="TAALA 4 · TRACE + LIMIT" at={beat("b5") + 2} until={beat("b6") + 6} />
    </Shot>

    {/* 6a · four locks vs a small prize (diagram) */}
    <Shot from={beat("b6")} to={cue("notpocket") - 4}>
      <LockFinale />
    </Shot>

    {/* 6b · payoff: the thief asks for your OTP instead (2D story) */}
    <Shot from={cue("notpocket") - 4} to={LOOP_AT} outFx="cut">
      <StoryPanel from={cue("notpocket") - 4} to={LOOP_AT} poses={[{ src: S("O1"), at: 0 }]} cam={[[cue("notpocket") - 4, 1.0, 768, 1376], [LOOP_AT, 1.14, 800, 1150]]} />
      <Bubble text="Sir, OTP bata dijiye…" at={cue("notpocket") + 4} x={600} y={560} size={46} />
      <Chip text="OTP" at={cue("otp")} x={270} y={1060} tone="bad" size={110} />
    </Shot>

    {/* loop: the last ~0.5 s replays the frame-0 run-up, so frame 0 follows seamlessly */}
    <Shot from={LOOP_AT} to={DURATION} inFx="cut" outFx="cut">
      <HookScene t0={DURATION} />
      <HookTitle always />
    </Shot>

    <TermCard term="Inductive coupling" sub="machine ki field se card ko bijli" at={cue("term1")} y={1300} hold={44} />
    <TermCard term="Cryptogram" sub="har tap ka one-time code" at={cue("term2")} y={350} hold={44} />

    <ShareLine />
    <LockMeter />
    <CineHeader series="HOW IT WORKS" />
    <AudioMix />
  </AbsoluteFill>
);

/* ───────────── Cover (still) ───────────── */
export const ContactlessTapCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.baseDeep }}>
    <StoryPanel from={0} to={1} poses={[{ src: S("M1"), at: 0 }]} cam={[[0, 1.1, 768, 1500]]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,17,31,0.9) 0%, rgba(8,17,31,0.55) 34%, rgba(8,17,31,0) 52%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 112, lineHeight: 1.04, color: C.text, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
      Bina PIN ₹5,000…
      <br />
      chor <span style={{ color: C.amber }}>kyun nahi</span> lagata?
    </div>
    <CineHeader series="HOW IT WORKS" />
  </AbsoluteFill>
);
