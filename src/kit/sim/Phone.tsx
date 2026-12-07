/**
 * Pixel phone for sim reels: a 72x120 pixel-art body drawn on a PixelCanvas (5 px per art
 * pixel) and zoomed 1.2× (= exactly 6 px per art pixel). Children render inside the screen
 * area (SCREEN, in un-zoomed px). Shakes are passed in as whole-pixel offsets.
 */
import React from "react";
import { box, fill, PixelCanvas } from "./pixel";

export const PHONE_ART = { w: 72, h: 120, scale: 5 } as const;
export const PHONE_ZOOM = 1.2;
/** Screen area inside the phone, in un-zoomed output px (art pixels 5..67 x 11..105). */
export const SCREEN = { left: 25, top: 55, w: 310, h: 470 } as const;
/** Rendered size after the zoom. */
export const PHONE_SIZE = { w: PHONE_ART.w * PHONE_ART.scale * PHONE_ZOOM, h: PHONE_ART.h * PHONE_ART.scale * PHONE_ZOOM };

export const drawPhone = (ctx: CanvasRenderingContext2D) => {
  box(ctx, 0, 0, 72, 120, "#020617", 4);
  box(ctx, 1, 1, 70, 118, "#1E293B", 3);
  fill(ctx, 2, 8, 2, 104, "#334155");
  box(ctx, 4, 10, 64, 96, "#020617", 2);
  box(ctx, 5, 11, 62, 94, "#0B1220", 1);
  fill(ctx, 30, 5, 12, 2, "#020617");
  fill(ctx, 45, 5, 2, 2, "#0EA5E9");
  fill(ctx, 28, 110, 16, 3, "#334155");
};

export const PixelPhone: React.FC<{
  /** Top of the phone in output px. Centred horizontally unless `centerX` is given. */
  top: number;
  centerX?: number;
  dx?: number;
  dy?: number;
  children?: React.ReactNode;
}> = ({ top, centerX = 540, dx = 0, dy = 0, children }) => {
  const w = PHONE_ART.w * PHONE_ART.scale;
  const h = PHONE_ART.h * PHONE_ART.scale;
  return (
    <div
      style={{
        position: "absolute",
        left: centerX - w / 2 + dx,
        top: top + dy,
        width: w,
        height: h,
        transform: `scale(${PHONE_ZOOM})`,
        transformOrigin: "top center",
      }}
    >
      <PixelCanvas w={PHONE_ART.w} h={PHONE_ART.h} scale={PHONE_ART.scale} draw={drawPhone} />
      <div style={{ position: "absolute", left: SCREEN.left, top: SCREEN.top, width: SCREEN.w, height: SCREEN.h, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
};
