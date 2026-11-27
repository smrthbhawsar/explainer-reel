/**
 * "Tumhara OTP crack ho sakta hai?" — pilot no-voiceover 8-bit sim reel.
 *
 * Everything is a pure function of time from ./otp-crack/timeline.ts; the soundtrack is generated
 * from the same file (`npm run sim-audio -- otp-crack`).
 */
import React, { useCallback } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame } from "remotion";
import { Watermark } from "../kit/Watermark";
import { PixelCaptions } from "../kit/sim/PixelCaption";
import { box, crisp, fill, FONT, PixelBox, PixelCanvas, PX, Scanlines, SimBackground, usePixelFonts } from "../kit/sim/pixel";
import { SpeedHud } from "../kit/sim/SpeedHud";
import {
  CAPTIONS,
  DURATION,
  FLASH_S,
  FPS,
  guessesAt,
  phaseAt,
  READ_STEP,
  REAL_OTP,
  RING_BURSTS,
  SLOW_GUESS_TIMES,
  T,
  TOTAL_CODES,
  TYPE_CPS,
  WRONG_DELAY,
  WRONG_LEN,
} from "./otp-crack/timeline";

export { DURATION };

// ── Layout ───────────────────────────────────────────────────────────────────────────────
const PHONE = { w: 72, h: 120, scale: 5, top: 440 };
/** Whole-phone zoom (5 px/pixel × 1.2 = exactly 6 px per art pixel, so it stays crisp). */
const PHONE_ZOOM = 1.2;
const PHONE_LEFT = (1080 - PHONE.w * PHONE.scale) / 2;
// Screen area inside the phone, in output px (logical 5..67 x 11..105).
const SCREEN = { left: 25, top: 55, w: 310, h: 470 };
const GRID = { n: 100, scale: 4, top: 1250 };
const GRID_LEFT = (1080 - GRID.n * GRID.scale) / 2;

// ── Time helpers ─────────────────────────────────────────────────────────────────────────
/** Frame index inside the hook loop (the hook also plays as the loop tail, so the replay is seamless). */
const hookFrame = (frame: number, t: number) => (t >= T.loop ? frame - Math.round(T.loop * FPS) : frame);
const isHook = (t: number) => t < T.slowStart || t >= T.loop;
const fakeCode = (k: number) => Math.floor(random(`otp-${k}`) * 1_000_000);
/** Codes "tried" during the hook (racing; wraps). One value drives the grid, phone bar and HUD. */
const hookTried = (hf: number) => (hf * 12_000) % TOTAL_CODES;
const pad = (n: number, d = 6) => String(Math.max(0, Math.floor(n))).padStart(d, "0");

/** The code currently shown on the phone. */
const codeAt = (frame: number, t: number): number => {
  if (isHook(t)) return fakeCode(hookFrame(frame, t));
  if (t < T.firstGuess) {
    // SLOWING…: updates get further apart, then land on 000000.
    const u = (t - T.slowStart) / (T.firstGuess - T.slowStart);
    const k = Math.floor(14 * (1 - (1 - u) * (1 - u)));
    return k >= 13 ? 0 : fakeCode(1000 + k);
  }
  const g = guessesAt(Math.min(t, T.freeze));
  return Math.max(0, g - 1);
};

const lastGuessTime = (t: number) => {
  let last = -1;
  for (const g of SLOW_GUESS_TIMES) if (g <= t) last = g;
  return last;
};

const inBurst = (t: number) => RING_BURSTS.some(([a, b]) => t >= a && t < b);

// ── Phone body (canvas) ──────────────────────────────────────────────────────────────────
const drawPhone = (ctx: CanvasRenderingContext2D) => {
  box(ctx, 0, 0, 72, 120, "#020617", 4);
  box(ctx, 1, 1, 70, 118, "#1E293B", 3);
  fill(ctx, 2, 8, 2, 104, "#334155");
  box(ctx, 4, 10, 64, 96, "#020617", 2);
  box(ctx, 5, 11, 62, 94, "#0B1220", 1);
  fill(ctx, 30, 5, 12, 2, "#020617");
  fill(ctx, 45, 5, 2, 2, "#0EA5E9");
  fill(ctx, 28, 110, 16, 3, "#334155");
};

// ── Lock icon ────────────────────────────────────────────────────────────────────────────
const drawLock = (ctx: CanvasRenderingContext2D) => {
  const c = PX.red;
  fill(ctx, 4, 0, 6, 2, c);
  fill(ctx, 2, 2, 2, 6, c);
  fill(ctx, 10, 2, 2, 6, c);
  box(ctx, 0, 7, 14, 10, c, 1);
  fill(ctx, 6, 10, 2, 4, PX.darkRed);
};

// ── Caller avatar ────────────────────────────────────────────────────────────────────────
const drawAvatar = (ctx: CanvasRenderingContext2D) => {
  box(ctx, 0, 0, 16, 16, "#334155", 3);
  box(ctx, 5, 3, 6, 6, "#94A3B8", 1);
  box(ctx, 3, 10, 10, 6, "#94A3B8", 2);
};

const DigitBoxes: React.FC<{ code: string; flashIdx: number | null; color: string }> = ({ code, flashIdx, color }) => (
  <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
    {code.split("").map((d, i) => (
      <div
        key={i}
        style={{
          width: 44,
          height: 60,
          boxSizing: "border-box",
          border: `4px solid ${i === flashIdx ? PX.ink : color}`,
          background: i === flashIdx ? PX.ink : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 26, marginTop: 4, color: i === flashIdx ? PX.bg : PX.ink }}>{d}</span>
      </div>
    ))}
  </div>
);

const Keypad: React.FC<{ hot: number | null }> = ({ hot }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 62px)", gap: 8, justifyContent: "center" }}>
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, -1, 0, -2].map((k) => (
      <div
        key={k}
        style={{
          height: 26,
          background: k === hot ? PX.cyan : k < 0 ? "transparent" : PX.line,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {k >= 0 ? <span style={{ ...crisp, fontFamily: FONT.hud, fontSize: 18, color: k === hot ? PX.bg : PX.dim }}>{k}</span> : null}
      </div>
    ))}
  </div>
);

const ScreenText: React.FC<{ size: number; color?: string; font?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size,
  color = PX.ink,
  font = FONT.title,
  children,
  style,
}) => <div style={{ ...crisp, fontFamily: font, fontSize: size, lineHeight: `${Math.round(size * 1.3)}px`, color, textAlign: "center", ...style }}>{children}</div>;

const OtpScreen: React.FC<{ frame: number; t: number }> = ({ frame, t }) => {
  const code = pad(codeAt(frame, t));
  const theory = t >= T.firstGuess && t < T.freeze;
  const slow = t >= T.firstGuess && t < T.x1000;
  const g = lastGuessTime(t);
  const since = t - g;
  const flashIdx = slow && g >= 0 && since < 0.15 ? 5 : null;
  const wrong = slow && g >= 0 && since >= WRONG_DELAY && since < WRONG_DELAY + WRONG_LEN;
  const frozen = t >= T.freeze;
  const tried = isHook(t) ? hookTried(hookFrame(frame, t)) : guessesAt(Math.min(t, T.freeze));
  const pct = (tried / TOTAL_CODES) * 100;
  const hot = slow ? (since < 0.15 ? Number(code[5]) : null) : frozen ? null : Math.floor(random(`key-${frame}`) * 10);
  const blink = Math.floor(frame / 6) % 2 === 0;

  return (
    <div style={{ position: "absolute", inset: 0, padding: "16px 14px", display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <ScreenText size={16} font={FONT.hud} color={PX.dim}>12:00</ScreenText>
        <ScreenText size={16} font={FONT.hud} color={PX.dim}>5G</ScreenText>
      </div>
      <ScreenText size={22} color={PX.cyan} style={{ marginTop: 18 }}>BANK OTP</ScreenText>
      <div style={{ height: 34, marginTop: 12, display: "flex", justifyContent: "center" }}>
        {theory ? (
          <div style={{ background: PX.yellow, padding: "6px 10px 2px" }}>
            <ScreenText size={14} color={PX.bg}>NO LIMIT MODE</ScreenText>
          </div>
        ) : null}
      </div>
      <ScreenText size={18} font={FONT.hud} color={PX.dim} style={{ marginTop: 14 }}>ENTER OTP</ScreenText>
      <div style={{ marginTop: 10 }}>
        <DigitBoxes code={code} flashIdx={flashIdx} color={wrong ? PX.red : PX.cyan} />
      </div>
      <div style={{ height: 30, marginTop: 14 }}>
        {wrong ? (
          <ScreenText size={18} color={PX.red}>X WRONG</ScreenText>
        ) : !frozen && !slow && blink ? (
          <ScreenText size={16} color={PX.green}>TRYING...</ScreenText>
        ) : null}
      </div>
      <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1, height: 16, background: PX.line, position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, pct)}%`, background: PX.green }} />
        </div>
        <ScreenText size={14} font={FONT.hud} color={PX.dim} style={{ width: 70, textAlign: "right" }}>
          {pct < 10 ? pct.toFixed(1) : pct.toFixed(0)}%
        </ScreenText>
      </div>
      <div style={{ marginTop: 18 }}>
        <Keypad hot={hot} />
      </div>
    </div>
  );
};

const LockedScreen: React.FC<{ t: number }> = ({ t }) => {
  const age = t - T.lockSlam;
  const scale = age < 2 / FPS ? 1.8 : age < 4 / FPS ? 1.25 : 1;
  const ticks = t >= T.expiry ? Math.min(10, Math.floor((t - T.expiry) / 0.25) + 1) : 0;
  const remain = Math.max(0, 300 - ticks * 30);
  const mmss = `${pad(Math.floor(remain / 60), 2)}:${pad(remain % 60, 2)}`;
  return (
    <div style={{ position: "absolute", inset: 0, background: PX.darkRed, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 34 }}>
      <div style={{ transform: `scale(${scale})` }}>
        <PixelCanvas w={14} h={17} scale={9} draw={drawLock} />
      </div>
      <ScreenText size={30} color={PX.red} style={{ marginTop: 20 }}>LOCKED</ScreenText>
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 52, height: 52, border: `5px solid ${PX.red}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ ...crisp, fontFamily: FONT.title, fontSize: 24, color: PX.red, marginTop: 4 }}>X</span>
          </div>
        ))}
      </div>
      <ScreenText size={20} font={FONT.hud} color={PX.ink} style={{ marginTop: 16 }}>3/3 GALAT TRY</ScreenText>
      {ticks > 0 ? (
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <ScreenText size={16} font={FONT.hud} color={PX.dim}>OTP EXPIRES IN</ScreenText>
          <ScreenText size={36} color={remain <= 60 ? PX.red : PX.yellow}>{mmss}</ScreenText>
        </div>
      ) : null}
    </div>
  );
};

const CallScreen: React.FC<{ t: number }> = ({ t }) => {
  const connected = t >= T.readOut - 0.3;
  const debit = t >= T.debit;
  const secs = connected ? 12 + Math.floor(t - T.readOut) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#04241F", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 30 }}>
      <ScreenText size={16} font={FONT.hud} color={PX.green}>{connected ? `ON CALL 00:${pad(secs, 2)}` : "INCOMING CALL"}</ScreenText>
      <div style={{ marginTop: 26 }}>
        <PixelCanvas w={16} h={16} scale={8} draw={drawAvatar} />
      </div>
      <ScreenText size={22} style={{ marginTop: 22 }}>UNKNOWN</ScreenText>
      <ScreenText size={16} font={FONT.hud} color={PX.dim} style={{ marginTop: 8 }}>+91 98XXX XXX10</ScreenText>
      <div style={{ background: PX.yellow, padding: "6px 10px 2px", marginTop: 14 }}>
        <ScreenText size={13} color={PX.bg}>"BANK HELPDESK"</ScreenText>
      </div>
      {!connected ? (
        <div style={{ display: "flex", gap: 80, marginTop: 48 }}>
          <div style={{ width: 64, height: 64, background: PX.red, clipPath: "polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)" }} />
          <div style={{ width: 64, height: 64, background: PX.green, clipPath: "polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)" }} />
        </div>
      ) : null}
      {debit ? (
        <div style={{ position: "absolute", left: 14, right: 14, top: 250 }}>
          <PixelBox border={PX.red} bg={PX.darkRed} bw={5} innerStyle={{ padding: "18px 8px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <ScreenText size={26} color={PX.red}>-RS 49,999</ScreenText>
            <ScreenText size={18} color={PX.ink}>DEBITED</ScreenText>
          </PixelBox>
        </div>
      ) : null}
    </div>
  );
};

const Phone: React.FC<{ frame: number; t: number }> = ({ frame, t }) => {
  const locked = t >= T.freeze && t < T.call;
  const call = t >= T.call && t < T.loop;
  // Shake: ringing bursts, the lock slam and the debit — always in whole 5-px steps.
  let dx = 0;
  let dy = 0;
  if (call && inBurst(t)) dx = frame % 4 < 2 ? -10 : 10;
  if (t >= T.lockSlam && t < T.lockSlam + 0.25) dy = frame % 2 ? 10 : -10;
  if (t >= T.debit && t < T.debit + 0.3) dx = frame % 2 ? 10 : -10;
  const glitch = t >= T.freeze && t < T.freeze + 2 / FPS;
  return (
    <div
      style={{
        position: "absolute",
        left: PHONE_LEFT + dx,
        top: PHONE.top + dy,
        width: PHONE.w * PHONE.scale,
        height: PHONE.h * PHONE.scale,
        transform: `scale(${PHONE_ZOOM})`,
        transformOrigin: "top center",
      }}
    >
      <PixelCanvas w={PHONE.w} h={PHONE.h} scale={PHONE.scale} draw={drawPhone} />
      <div style={{ position: "absolute", left: SCREEN.left, top: SCREEN.top, width: SCREEN.w, height: SCREEN.h, overflow: "hidden" }}>
        {call ? <CallScreen t={t} /> : locked && t >= T.lockSlam ? <LockedScreen t={t} /> : <OtpScreen frame={frame} t={t} />}
        {glitch ? <div style={{ position: "absolute", inset: 0, background: "rgba(241,245,249,0.85)" }} /> : null}
        {t >= T.freeze && t < T.lockSlam && !glitch ? <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)" }} /> : null}
      </div>
    </div>
  );
};

// ── Code grid: 10,00,000 codes ───────────────────────────────────────────────────────────
type GridMode = "zoomed" | "field";

const CodeGrid: React.FC<{ frame: number; t: number }> = ({ frame, t }) => {
  const slowZoom = t >= T.firstGuess && t < T.x1000;
  // x1000: 100x100 view of the first 10,000 codes (1 square = 1 code), so the fill is visible.
  const midZoom = t >= T.x1000 && t < T.x100k;
  const mode: GridMode = slowZoom ? "zoomed" : "field";
  const locked = t >= T.lockSlam && t < T.call;
  const hook = isHook(t) || (t >= T.slowStart && t < T.firstGuess);
  const hf = t < T.firstGuess ? frame : hookFrame(frame, t);
  const g = guessesAt(Math.min(t, T.freeze));
  const lastG = lastGuessTime(t);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const n = GRID.n;
      if (mode === "zoomed") {
        // 10x10 cells = codes 000000..000099
        for (let i = 0; i < 100; i++) {
          const x = (i % 10) * 10;
          const y = Math.floor(i / 10) * 10;
          let c: string = PX.faint;
          if (i < g) {
            const isNewest = i === g - 1;
            const since = t - lastG;
            c = isNewest && since < 0.15 ? PX.ink : isNewest && since >= WRONG_DELAY && since < WRONG_DELAY + WRONG_LEN ? PX.red : "#0E7490";
          }
          fill(ctx, x + 1, y + 1, 8, 8, c);
        }
        return;
      }
      fill(ctx, 0, 0, n, n, "#0C1626");
      for (let y = 0; y < n; y += 2) for (let x = (y / 2) % 2; x < n; x += 2) fill(ctx, x, y, 1, 1, PX.faint);
      if (locked) {
        // Only 3 codes ever get tried before the lock.
        const on = Math.floor(t * 4) % 2 === 0;
        [
          [23, 41],
          [71, 18],
          [55, 77],
        ].forEach(([x, y]) => fill(ctx, x, y, 1, 1, on ? PX.red : "#7F1D1D"));
        return;
      }
      const cells = midZoom ? Math.min(n * n, g) : Math.floor((hook ? hookTried(hf) : Math.min(TOTAL_CODES, g)) / 100);
      const rows = Math.floor(cells / n);
      fill(ctx, 0, 0, n, rows, "#0E7490");
      fill(ctx, 0, rows, cells % n, 1, "#0E7490");
      // bright scan head
      fill(ctx, cells % n, rows, 1, 1, PX.ink);
      if (rows > 0) fill(ctx, 0, rows - 1, n, 1, PX.teal);
    },
    [mode, g, t, lastG, locked, hook, hf, midZoom],
  );

  const label = slowZoom ? "000000-000099" : midZoom ? "000000-009999" : locked ? "SIRF 3 TRY" : "10,00,000 CODES";
  const tried = ((hook ? hookTried(hf) : Math.min(TOTAL_CODES, g)) / TOTAL_CODES) * 100;
  const right = locked
    ? "0.0003%"
    : slowZoom
      ? `${g}/100`
      : midZoom
        ? `${Math.floor(Math.min(10000, g) / 100)}%`
        : `${tried < 10 ? tried.toFixed(1) : tried.toFixed(0)}%`;
  // White "zoom" flash on every scale change.
  const flash = [T.firstGuess, T.x1000, T.x100k].some((z) => t >= z && t < z + 2 / FPS);

  return (
    <div style={{ position: "absolute", left: GRID_LEFT - 12, top: GRID.top - 64, width: GRID.n * GRID.scale + 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 44, padding: "0 4px" }}>
        <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 24, color: locked ? PX.red : PX.cyan }}>{label}</span>
        <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 24, color: locked ? PX.red : PX.green }}>{right}</span>
      </div>
      <PixelBox border={locked ? PX.red : PX.line} bg="#0C1626" bw={6} style={{ marginTop: 8 }} innerStyle={{ padding: 6, position: "relative" }}>
        <PixelCanvas w={GRID.n} h={GRID.n} scale={GRID.scale} draw={draw} />
        {flash ? <div style={{ position: "absolute", inset: 0, background: PX.ink }} /> : null}
      </PixelBox>
    </div>
  );
};

// ── Call bubbles ─────────────────────────────────────────────────────────────────────────
const Bubble: React.FC<{ who: string; text: string; color: string; ink: string; side: "left" | "right"; top: number; age: number }> = ({
  who,
  text,
  color,
  ink,
  side,
  top,
  age,
}) => {
  const scale = age < 2 / FPS ? 0.9 : 1;
  return (
    <div style={{ position: "absolute", top, [side]: 70, transform: `scale(${scale})`, transformOrigin: side === "left" ? "top left" : "top right" }}>
      <span style={{ ...crisp, fontFamily: FONT.hud, fontWeight: 700, fontSize: 22, color, display: "block", marginBottom: 8, textAlign: side }}>{who}</span>
      <PixelBox border={PX.ink} bg={color} bw={6} innerStyle={{ padding: "20px 26px 16px" }}>
        <div style={{ ...crisp, fontFamily: FONT.title, fontSize: 30, lineHeight: "42px", color: ink, whiteSpace: "pre" }}>{text}</div>
      </PixelBox>
    </div>
  );
};

const CallBubbles: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.askBubble || t >= T.loop) return null;
  const digits = Math.max(0, Math.min(6, Math.floor((t - T.readOut) / READ_STEP) + 1));
  return (
    <>
      <Bubble who="CALLER:" text={"SIR, OTP\nBATA DIJIYE"} color={PX.ink} ink={PX.bg} side="left" top={1210} age={t - T.askBubble} />
      {t >= T.readOut ? (
        <Bubble
          who="YOU:"
          text={REAL_OTP.slice(0, digits).split("").join(" ").padEnd(11, " ")}
          color={PX.green}
          ink={PX.bg}
          side="right"
          top={1430}
          age={t - T.readOut}
        />
      ) : null}
    </>
  );
};

// ── HUD values ───────────────────────────────────────────────────────────────────────────
const hudState = (frame: number, t: number) => {
  const p = phaseAt(t);
  const flash = p.flash && t - p.from < FLASH_S ? p.flash : null;
  let rate = p.rate;
  if (p.id === "slowing") rate = Math.pow(10, 5 * (1 - (t - p.from) / (p.to - p.from)));
  const meter = rate <= 0 ? 0 : Math.log10(rate + 1) / 5;
  let counter: number;
  let color: string = PX.green;
  if (isHook(t)) counter = hookTried(hookFrame(frame, t));
  else if (t < T.firstGuess) counter = 0;
  else if (t < T.freeze) counter = guessesAt(t);
  else {
    counter = 3;
    color = PX.red;
  }
  const labelColor = p.id === "locked" ? PX.red : PX.cyan;
  return { label: p.label, icon: p.icon, flash, meter, counter, color, labelColor };
};

/** `hideCaptions` is used to render a clean frame for the cover background. */
export const OtpCrackReel: React.FC<{ hideCaptions?: boolean }> = ({ hideCaptions = false }) => {
  usePixelFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const hud = hudState(frame, t);
  const showGrid = t < T.call || t >= T.loop;
  const freezeFlash = t >= T.freeze && t < T.freeze + 2 / FPS;

  return (
    <AbsoluteFill style={{ background: PX.bg, overflow: "hidden" }}>
      <Audio src={staticFile("otp-crack/soundtrack.mp3")} />
      <SimBackground tint={t >= T.lockSlam && t < T.call ? "rgba(127,29,29,0.18)" : undefined} />
      <Phone frame={frame} t={t} />
      {showGrid ? <CodeGrid frame={frame} t={t} /> : null}
      <CallBubbles t={t} />
      <SpeedHud
        label={hud.label}
        icon={hud.icon}
        flash={hud.flash}
        meter={hud.meter}
        counterLabel={"CODES\nTRIED"}
        counter={hud.counter}
        counterColor={hud.color}
        labelColor={hud.labelColor}
      />
      <Watermark style={{ position: "absolute", top: 36, right: 36 }} />
      {hideCaptions ? null : <PixelCaptions captions={CAPTIONS} cps={TYPE_CPS} />}
      {freezeFlash ? <div style={{ position: "absolute", inset: 0, background: "rgba(241,245,249,0.25)" }} /> : null}
      <Scanlines />
    </AbsoluteFill>
  );
};
