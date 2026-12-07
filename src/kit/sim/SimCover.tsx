/**
 * Reel cover for sim reels (1080x1920): a clean reel frame (captions hidden) with a big pixel
 * title chip in the reel's own caption style. The title + sub chip sit inside the 3:4 band
 * (y 240–1680) that the Instagram profile grid shows.
 *
 * Specs live in src/reels/sim-covers.json; rendered by `npm run sim-publish -- <slug>`.
 */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { crisp, FONT, PixelBox, PX, usePixelFonts } from "./pixel";

export type SimCoverSpec = {
  reelId: string;
  /** Reel frame used as the background (rendered with hideCaptions). */
  frame: number;
  /** 2 lines; wrap one word in {} for the accent colour. */
  title: string[];
  /** Small chip under the title (key numbers / terms). */
  sub: string;
  accent: string;
};

const Line: React.FC<{ text: string; size: number; accent: string }> = ({ text, size, accent }) => {
  const parts = text.split(/(\{[^}]+\})/).filter(Boolean);
  return (
    <div style={{ ...crisp, fontFamily: FONT.title, fontSize: size, lineHeight: `${Math.round(size * 1.3)}px`, color: PX.ink, textShadow: "0 6px 0 rgba(0,0,0,0.6)" }}>
      {parts.map((p, i) =>
        p.startsWith("{") ? (
          <span key={i} style={{ color: accent }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};

export const SimCover: React.FC<{ slug: string; spec: SimCoverSpec }> = ({ slug, spec }) => {
  usePixelFonts();
  const plain = spec.title.map((l) => l.replace(/[{}]/g, ""));
  const longest = Math.max(...plain.map((l) => l.length));
  const size = Math.floor(Math.min(72, 900 / longest) / 2) * 2;
  return (
    <AbsoluteFill style={{ background: PX.bg }}>
      <Img src={staticFile(`${slug}/cover-bg.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      {/* darken the title band so it reads at thumbnail size */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, height: 330, background: "linear-gradient(rgba(11,15,25,0.85), rgba(11,15,25,0.55) 75%, transparent)" }} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <PixelBox border={PX.ink} bg="rgba(11,15,25,0.95)" bw={8} innerStyle={{ padding: "28px 40px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {spec.title.map((l, i) => (
            <Line key={i} text={l} size={size} accent={spec.accent} />
          ))}
          <div style={{ background: PX.yellow, padding: "12px 20px 6px", marginTop: 12 }}>
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 26, color: PX.bg }}>{spec.sub}</span>
          </div>
        </PixelBox>
      </div>
    </AbsoluteFill>
  );
};
