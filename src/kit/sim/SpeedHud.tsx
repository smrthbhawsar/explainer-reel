/**
 * The time-dial HUD for sim reels: speed label (with red "xN FASTER!" flashes), a rate meter,
 * and a live counter with leading zeros. Sits in the top band; the @60secstack watermark sits
 * above it at top-right.
 */
import React from "react";
import { crisp, FONT, PixelBox, PX } from "./pixel";

export type HudIcon = "play" | "pause" | "stop";

const Icon: React.FC<{ kind: HudIcon; color: string }> = ({ kind, color }) => {
  if (kind === "play")
    return (
      <div style={{ width: 0, height: 0, borderTop: "12px solid transparent", borderBottom: "12px solid transparent", borderLeft: `18px solid ${color}` }} />
    );
  if (kind === "pause")
    return (
      <div style={{ display: "flex", gap: 6 }}>
        <div style={{ width: 7, height: 24, background: color }} />
        <div style={{ width: 7, height: 24, background: color }} />
      </div>
    );
  return <div style={{ width: 22, height: 22, background: color }} />;
};

export const SpeedHud: React.FC<{
  label: string;
  icon: HudIcon;
  /** When set, the chip turns red and shows this instead (e.g. "x1000 FASTER!"). */
  flash?: string | null;
  /** 0..1 fill of the rate meter. */
  meter: number;
  counterLabel: string;
  counter: number;
  digits?: number;
  /** Counter colour (red when blocked, etc.). */
  counterColor?: string;
  labelColor?: string;
  top?: number;
}> = ({ label, icon, flash, meter, counterLabel, counter, digits = 7, counterColor = PX.green, labelColor = PX.cyan, top = 118 }) => {
  const text = flash ?? label;
  const chipBorder = flash ? PX.ink : labelColor;
  const chipBg = flash ? PX.red : PX.bg;
  const chipInk = flash ? PX.ink : labelColor;
  const bars = 12;
  const lit = Math.round(Math.max(0, Math.min(1, meter)) * bars);
  const raw = String(Math.max(0, Math.floor(counter)));
  const padded = raw.length >= digits ? raw : "0".repeat(digits - raw.length) + raw;
  const lead = padded.length - raw.length;

  return (
    <div style={{ position: "absolute", top, left: 36, right: 36, height: 72, display: "flex", alignItems: "center", gap: 18 }}>
      <PixelBox
        border={chipBorder}
        bg={chipBg}
        bw={5}
        style={{ height: 72, minWidth: 372 }}
        innerStyle={{ display: "flex", alignItems: "center", gap: 14, padding: "0 20px" }}
      >
        <Icon kind={icon} color={chipInk} />
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 26, color: chipInk, marginTop: 4 }}>{text}</span>
      </PixelBox>
      <div style={{ flex: 1, height: 72, display: "flex", alignItems: "flex-end", gap: 5, padding: "0 4px 6px" }}>
        {Array.from({ length: bars }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 16 + i * 3.5,
              background: i < lit ? (i >= bars - 3 ? PX.red : i >= bars - 6 ? PX.yellow : PX.green) : PX.faint,
            }}
          />
        ))}
      </div>
      <PixelBox
        border={PX.ink}
        bg={PX.bg}
        bw={5}
        style={{ height: 72 }}
        innerStyle={{ display: "flex", alignItems: "center", gap: 12, padding: "0 16px" }}
      >
        <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 18, lineHeight: "18px", color: PX.dim, minWidth: 72 }}>
          {counterLabel}
        </span>
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 28, marginTop: 4 }}>
          <span style={{ color: PX.faint }}>{padded.slice(0, lead)}</span>
          <span style={{ color: counterColor }}>{padded.slice(lead)}</span>
        </span>
      </PixelBox>
    </div>
  );
};
