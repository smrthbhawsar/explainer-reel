/**
 * Typewriter caption chip for sim reels (top band, boxed, 1–2 short lines).
 * Modelled on the reference reels: the box appears at full size, text types in, the box holds
 * for a few seconds and disappears instantly. Optional numbered "level" badge.
 *
 * Line timing rule (must match captionCharTimes() in the reel's timeline, which the audio
 * generator uses for the typing ticks): line i starts at from + lineDelay[i] if given,
 * otherwise right after the previous line finishes typing.
 */
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { crisp, FONT, PixelBox, PX } from "./pixel";

export type SimCaption = {
  from: number;
  to: number;
  badge?: number;
  lines: string[];
  accent?: number;
  lineDelay?: number[];
  big?: boolean;
};

const lineStarts = (c: SimCaption, cps: number) => {
  const starts: number[] = [];
  let cursor = c.from;
  c.lines.forEach((line, i) => {
    const s = c.lineDelay?.[i] !== undefined ? c.from + c.lineDelay[i] : cursor;
    starts.push(s);
    cursor = s + line.length / cps;
  });
  return starts;
};

const MAX_W = 940;

export const PixelCaptions: React.FC<{
  captions: SimCaption[];
  cps: number;
  top?: number;
  accent?: string;
  border?: string;
}> = ({ captions, cps, top = 236, accent = PX.cyan, border = PX.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = captions.find((x) => t >= x.from && t < x.to);
  if (!c) return null;

  const starts = lineStarts(c, cps);
  const sizes = c.lines.map((line, i) => {
    const base = c.big ? (i === 0 ? 64 : 44) : 40;
    // Press Start 2P glyphs are square: width ≈ fontSize per character.
    return Math.floor(Math.min(base, (MAX_W - 80) / Math.max(1, line.length)) / 2) * 2;
  });
  // The box is sized for the full text, so it doesn't grow while typing.
  const widest = Math.max(...c.lines.map((l, i) => l.length * sizes[i]));
  const boxW = Math.min(MAX_W, widest + 72);
  const age = t - c.from;
  // 2-step pop: 94% for 2 frames, then 100%.
  const scale = age < 2 / fps ? 0.94 : 1;
  const typingLine = c.lines.findIndex((l, i) => (t - starts[i]) * cps < l.length);
  const cursorOn = Math.floor(t * 4) % 2 === 0;

  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", transform: `scale(${scale})` }}>
        <PixelBox
          border={border}
          bg="rgba(11,15,25,0.94)"
          bw={6}
          style={{ width: boxW }}
          innerStyle={{ padding: "22px 30px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}
        >
          {c.lines.map((line, i) => {
            const shown = Math.max(0, Math.min(line.length, Math.floor((t - starts[i]) * cps)));
            const isAccent = i === (c.accent ?? -1);
            return (
              <div
                key={i}
                style={{
                  ...crisp,
                  fontFamily: FONT.title,
                  fontSize: sizes[i],
                  lineHeight: `${Math.round(sizes[i] * 1.25)}px`,
                  height: Math.round(sizes[i] * 1.25),
                  color: isAccent ? accent : PX.ink,
                  textShadow: `0 ${Math.max(3, sizes[i] / 10)}px 0 rgba(0,0,0,0.6)`,
                  position: "relative",
                }}
              >
                {/* invisible full line keeps the width stable */}
                <span style={{ visibility: "hidden" }}>{line}</span>
                <span style={{ position: "absolute", left: 0, top: 0 }}>
                  {line.slice(0, shown)}
                  {i === typingLine && shown > 0 && cursorOn ? (
                    <span style={{ background: isAccent ? accent : PX.ink, color: "transparent" }}>_</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </PixelBox>
        {c.badge !== undefined ? (
          <PixelBox
            border={PX.ink}
            bg={PX.green}
            bw={5}
            style={{ position: "absolute", left: -22, top: -26, width: 64, height: 64 }}
            innerStyle={{ display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 28, color: PX.bg, marginTop: 4 }}>{c.badge}</span>
          </PixelBox>
        ) : null}
      </div>
    </div>
  );
};
