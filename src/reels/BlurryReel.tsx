/**
 * "Reel pehle dhundhli kyun?" — no-voiceover 8-bit sim reel about adaptive bitrate streaming.
 * Every visual is a pure function of t and ./blurry-reel/timeline.ts; the soundtrack is generated
 * from the same file (`npm run sim-audio -- blurry-reel`).
 */
import React, { useCallback } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Watermark } from "../kit/Watermark";
import { PixelCaptions } from "../kit/sim/PixelCaption";
import { PixelPhone, PHONE_SIZE } from "../kit/sim/Phone";
import { crisp, fill, FONT, PixelBox, PixelCanvas, PX, Scanlines, SimBackground, usePixelFonts } from "../kit/sim/pixel";
import { SpeedHud } from "../kit/sim/SpeedHud";
import {
  CAPTIONS,
  CHUNK_SIZE,
  chunksAt,
  COL_TIMES,
  DURATION,
  FLASH_S,
  FPS,
  isHook,
  netAt,
  NUM_CHUNKS,
  phaseAt,
  QUALITIES,
  qualityAt,
  RACE_FAST,
  RACE_SLOW,
  ROW_TIMES,
  T,
  TYPE_CPS,
  CHUNKS,
} from "./blurry-reel/timeline";

export { DURATION };

const PHONE_TOP = 440;
const PHONE_BOTTOM = PHONE_TOP + PHONE_SIZE.h; // 1160
const SHELF_TOP = 1222;
const QCOLOR: Record<number, string> = { 0: PX.dim, 240: PX.red, 480: PX.yellow, 720: PX.cyan, 1080: PX.green };
const BLOCK: Record<number, number> = { 240: 6, 480: 3, 720: 2, 1080: 1 };

// ── The "video" playing on the phone: a little beach scene, re-sampled at the quality's block size
const SKY = ["#1E1B4B", "#312E81", "#5B21B6", "#BE185D", "#EA580C", "#FB923C"];
const sceneColor = (x: number, y: number, tt: number): string => {
  // palm tree (left)
  if (x >= 7 && x <= 8 && y >= 30) return "#0F172A";
  if (y >= 26 && y <= 31 && Math.abs(x - 8) <= 7 - Math.abs(y - 28)) return "#0F172A";
  if (y < 60) {
    const dx = x - 33;
    const dy = y - 47;
    if (dx * dx + dy * dy <= 90) return "#FDE68A";
    const cx = (((x + tt * 4) % 62) + 62) % 62;
    if (y >= 13 && y <= 15 && cx > 8 && cx < 24) return "#F9A8D4";
    if (y >= 23 && y <= 25 && cx > 36 && cx < 52) return "#F9A8D4";
    return SKY[Math.min(5, Math.floor(y / 10))];
  }
  // boat crossing the sea
  const bx = ((tt * 5) % 84) - 12;
  if (y >= 62 && y <= 64 && x >= bx && x <= bx + 11) return "#0F172A";
  if (y >= 53 && y < 62 && x >= bx + 4 && x <= bx + 4 + (y - 53) * 0.7) return "#F1F5F9";
  if (Math.abs(x - 33) < 11 - (y - 60) * 0.25 && Math.sin(x * 0.9 + y * 1.7 + tt * 4) > 0.55) return "#FDE68A";
  return y < 72 ? "#1D4ED8" : y < 84 ? "#1E3A8A" : "#172554";
};

const VideoScreen: React.FC<{ t: number; q: number }> = ({ t, q }) => {
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      fill(ctx, 0, 0, 62, 94, "#05070D");
      if (!q) return;
      const b = BLOCK[q];
      for (let y = 0; y < 94; y += b) for (let x = 0; x < 62; x += b) fill(ctx, x, y, b, b, sceneColor(x + b / 2, y + b / 2, t));
    },
    [t, q],
  );
  const net = netAt(t);
  const bars = Math.round(net * 4);
  const spin = Math.floor(t * 8) % 8;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <PixelCanvas w={62} h={94} scale={5} draw={draw} />
      {/* status bar */}
      <div style={{ position: "absolute", top: 10, left: 12, right: 12, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        {q ? (
          <div style={{ background: QCOLOR[q], padding: "6px 8px 2px" }}>
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 16, color: PX.bg }}>{q}P</span>
          </div>
        ) : (
          <span />
        )}
        <div style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ width: 7, height: 8 + i * 5, background: i < bars ? PX.ink : "rgba(241,245,249,0.25)" }} />
          ))}
        </div>
      </div>
      {!q ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <div style={{ position: "relative", width: 70, height: 70 }}>
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              const on = (i - spin + 8) % 8;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 29 + Math.round(Math.cos(a) * 26),
                    top: 29 + Math.round(Math.sin(a) * 26),
                    width: 12,
                    height: 12,
                    background: PX.ink,
                    opacity: on === 0 ? 1 : on < 3 ? 0.5 : 0.15,
                  }}
                />
              );
            })}
          </div>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontSize: 20, color: PX.dim }}>LOADING</span>
        </div>
      ) : null}
      {t >= T.meta && t < T.loop ? (
        // Meta beat: the phone is playing THIS reel — a mini copy of our HUD on its screen.
        <div style={{ position: "absolute", left: 12, right: 12, top: 52 }}>
          <PixelBox border={PX.cyan} bg="rgba(11,15,25,0.92)" bw={4} innerStyle={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px 6px" }}>
            <div style={{ width: 0, height: 0, borderTop: "8px solid transparent", borderBottom: "8px solid transparent", borderLeft: `12px solid ${PX.cyan}` }} />
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 14, color: PX.cyan }}>YE WALI REEL</span>
          </PixelBox>
        </div>
      ) : null}
    </div>
  );
};

// ── Upgrade pop: "+720P!" floating left of the phone
const UpgradePop: React.FC<{ t: number }> = ({ t }) => {
  const ups = CHUNKS.map((c, i) => ({ c, prev: i ? CHUNKS[i - 1].q : 0 })).filter(({ c, prev }) => c.q !== prev && c.land > T.firstChunk);
  const cur = ups.filter(({ c }) => t >= c.land && t < c.land + 0.8).pop();
  if (!cur) return null;
  const age = t - cur.c.land;
  const down = cur.c.q < cur.prev;
  return (
    <div style={{ position: "absolute", left: 40, top: 720 - Math.floor(age * 10) * 6, width: 260, textAlign: "center" }}>
      <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 34, color: QCOLOR[cur.c.q], textShadow: "0 4px 0 rgba(0,0,0,0.6)" }}>
        {down ? "-" : "+"}
        {cur.c.q}P!
      </span>
    </div>
  );
};

// ── Speed chip + pipe between the server shelf and the phone
const Pipe: React.FC<{ t: number }> = ({ t }) => {
  const list = chunksAt(t);
  const downloading = list.find(({ chunk }) => t >= chunk.from && t < chunk.land);
  const racing = t >= T.race && t < T.x2;
  const lift = t >= T.lift && t < T.liftEnd;
  const known = isHook(t) || t >= T.measure;
  const speed = lift ? "0.2 MBPS" : known ? "6 MBPS" : "???";
  return (
    <>
      <div style={{ position: "absolute", left: 534, top: PHONE_BOTTOM, width: 12, height: SHELF_TOP - PHONE_BOTTOM, background: PX.line }} />
      {downloading && !racing
        ? [0, 1, 2].map((k) => {
            const y = SHELF_TOP - 12 - (((t * 4 + k / 3) % 1) * (SHELF_TOP - PHONE_BOTTOM));
            return <div key={k} style={{ position: "absolute", left: 532, top: Math.round(y / 4) * 4, width: 16, height: 12, background: QCOLOR[downloading.chunk.q] }} />;
          })
        : null}
      {!racing ? (
        <div style={{ position: "absolute", left: 572, top: PHONE_BOTTOM + 10 }}>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color: lift ? PX.red : known ? PX.green : PX.dim }}>NET: {speed}</span>
        </div>
      ) : null}
    </>
  );
};

// ── Server shelf: 4 qualities × 8 chunks
const Shelf: React.FC<{ t: number }> = ({ t }) => {
  const hook = isHook(t);
  const list = chunksAt(t);
  const rowsOn = QUALITIES.map((_, i) => hook || t >= ROW_TIMES[i]);
  const colsOn = Array.from({ length: NUM_CHUNKS }, (_, i) => hook || t >= COL_TIMES[i]);
  const anyCols = colsOn.some(Boolean);
  const blink = Math.floor(t * 8) % 2 === 0;
  const CELL_W = 88;
  const CELL_H = 70;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: SHELF_TOP }}>
      <PixelBox border={PX.line} bg="#0C1626" bw={6} innerStyle={{ padding: "12px 14px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color: PX.cyan }}>SERVER</span>
          <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color: PX.dim }}>{anyCols ? "1 TUKDA = 2 SEC" : "POORI REEL"}</span>
        </div>
        {[...QUALITIES].reverse().map((q) => {
          const ri = QUALITIES.indexOf(q);
          const on = rowsOn[ri];
          return (
            <div key={q} style={{ display: "flex", alignItems: "center", height: CELL_H + 8 }}>
              <div style={{ width: 136, display: "flex", flexDirection: "column", gap: 4, opacity: on ? 1 : 0.25 }}>
                <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 18, color: QCOLOR[q] }}>{q}P</span>
                <span style={{ ...crisp, fontFamily: FONT.hud, fontSize: 16, color: PX.dim }}>{CHUNK_SIZE[q]}</span>
              </div>
              <div style={{ position: "relative", display: "flex", gap: anyCols ? 6 : 0, flex: 1, height: CELL_H }}>
                {Array.from({ length: NUM_CHUNKS }, (_, ci) => {
                  const pick = list.find((c) => c.col === ci && c.chunk.q === q);
                  const loading = pick && t < pick.chunk.land;
                  const picked = pick && !loading;
                  const bg = !on ? "transparent" : picked ? QCOLOR[q] : loading ? (blink ? QCOLOR[q] : "#1B2A44") : "#13213A";
                  return (
                    <div
                      key={ci}
                      style={{
                        width: CELL_W,
                        height: CELL_H,
                        background: bg,
                        boxSizing: "border-box",
                        border: on && colsOn[ci] ? `3px solid ${picked || loading ? PX.ink : "#1E3A5F"}` : "none",
                        opacity: on ? 1 : 0.2,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </PixelBox>
    </div>
  );
};

// ── ③ The race on a hypothetical 2 Mbps line
const Lane: React.FC<{ q: number; p: number; done: string; wait: string; color: string; spin: string }> = ({ q, p, done, wait, color, spin }) => (
    <div style={{ marginTop: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 24, color }}>
          {q}P <span style={{ color: PX.dim, fontSize: 18 }}>{CHUNK_SIZE[q]}</span>
        </span>
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 22, color: p >= 1 ? PX.green : PX.red }}>{p >= 1 ? done : `${wait} ${spin}`}</span>
      </div>
      <div style={{ height: 44, background: PX.line, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.round(p * 50) * 2}%`, background: color }} />
      </div>
    </div>
);

const Race: React.FC<{ t: number }> = ({ t }) => {
  const a = Math.max(0, Math.min(1, (t - T.race) / RACE_FAST));
  const b = Math.max(0, Math.min(1, (t - T.race) / RACE_SLOW));
  const spin = ["|", "/", "-", "\\"][Math.floor(t * 8) % 4];
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: SHELF_TOP }}>
      <PixelBox border={PX.yellow} bg="#0C1626" bw={6} innerStyle={{ padding: "18px 24px 26px" }}>
        <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 26, color: PX.yellow }}>AGAR NET 2 MBPS HO:</span>
        <Lane q={240} p={a} done="0.4 SEC  OK!" wait="..." color={PX.red} spin={spin} />
        <Lane q={1080} p={b} done="4 SEC" wait="4 SEC RUKO" color={PX.green} spin={spin} />
      </PixelBox>
    </div>
  );
};

/** `hideCaptions` renders a clean frame for the cover background. */
export const BlurryReel: React.FC<{ hideCaptions?: boolean }> = ({ hideCaptions = false }) => {
  usePixelFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = phaseAt(t);
  const flash = p.flash && t - p.from < FLASH_S ? p.flash : null;
  const q = qualityAt(t);
  const lift = t >= T.lift && t < T.liftEnd;
  const racing = t >= T.race && t < T.x2;
  const zoomFlash = [T.slow, T.race, T.x2].some((z) => t >= z && t < z + 2 / FPS);

  return (
    <AbsoluteFill style={{ background: PX.bg, overflow: "hidden" }}>
      <Audio src={staticFile("blurry-reel/soundtrack.mp3")} />
      <SimBackground tint={lift ? "rgba(2,6,23,0.55)" : undefined} />
      <PixelPhone top={PHONE_TOP}>
        <VideoScreen t={t} q={q} />
      </PixelPhone>
      {lift ? (
        <div style={{ position: "absolute", left: 790, top: 640 }}>
          <PixelBox border={PX.red} bg={PX.darkRed} bw={5} innerStyle={{ padding: "14px 16px 10px" }}>
            <div style={{ ...crisp, fontFamily: FONT.title, fontSize: 18, lineHeight: "26px", color: PX.red }}>{"LIFT MEIN\nNO SIGNAL"}</div>
          </PixelBox>
        </div>
      ) : null}
      <UpgradePop t={t} />
      <Pipe t={t} />
      {racing ? <Race t={t} /> : <Shelf t={t} />}
      <SpeedHud label={p.label} icon={p.icon} flash={flash} meter={netAt(t)} counterLabel={"VIDEO\nQUALITY"} counter={q} digits={4} counterColor={QCOLOR[q]} />
      <Watermark style={{ position: "absolute", top: 36, right: 36 }} />
      {hideCaptions ? null : <PixelCaptions captions={CAPTIONS} cps={TYPE_CPS} />}
      {zoomFlash ? <div style={{ position: "absolute", inset: 0, background: "rgba(241,245,249,0.18)" }} /> : null}
      <Scanlines />
    </AbsoluteFill>
  );
};
