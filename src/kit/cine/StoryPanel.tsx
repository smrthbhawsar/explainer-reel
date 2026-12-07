import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, H, W } from "./tokens";

/**
 * 2D story register: AI stills animated with a slow push-in, pose crossfades (with a tiny
 * scale bump so a pose change reads as motion), a navy grade + vignette so stills sit in the
 * same colour world as the 3D and diagram shots, and an overlay layer in IMAGE pixel space
 * (children positioned with the source image's own coordinates, e.g. a floor display).
 */
export type Pose = { src: string; at: number };

export const StoryPanel: React.FC<{
  poses: Pose[]; // first pose shows from `from`
  from: number;
  to: number;
  imgW?: number;
  imgH?: number;
  /** push-in focus in image px and zoom range */
  focus?: [number, number];
  zoom?: [number, number];
  /** extra camera keyframes: [frame, zoom, fx, fy] overrides zoom/focus when given */
  cam?: [number, number, number, number][];
  grade?: number; // 0..1 navy tint strength
  dim?: number; // 0..1 extra darkening (for CTA text)
  imageLayer?: React.ReactNode;
}> = ({ poses, from, to, imgW = 1536, imgH = 2752, focus, zoom = [1.0, 1.06], cam, grade = 0.22, dim = 0, imageLayer }) => {
  const f = useCurrentFrame();
  const s0 = Math.max(W / imgW, H / imgH); // cover scale
  const fx0 = focus ? focus[0] : imgW / 2;
  const fy0 = focus ? focus[1] : imgH / 2;
  let z: number;
  let fx: number;
  let fy: number;
  if (cam && cam.length) {
    const ks = cam.map((k) => k[0]);
    const opt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
    z = interpolate(f, ks, cam.map((k) => k[1]), opt);
    fx = interpolate(f, ks, cam.map((k) => k[2]), opt);
    fy = interpolate(f, ks, cam.map((k) => k[3]), opt);
  } else {
    z = interpolate(f, [from, to], zoom, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    fx = fx0;
    fy = fy0;
  }
  // pose crossfade + bump
  let bump = 0;
  for (const p of poses.slice(1)) {
    const d = f - p.at;
    if (d >= 0 && d < 10) bump = Math.max(bump, Math.sin((d / 10) * Math.PI) * 0.015);
  }
  const scale = s0 * z * (1 + bump);
  // keep the focus point at the same screen position as with the plain cover fit, clamped to the frame
  const sx = W / 2 - (fx - imgW / 2) * s0;
  const sy = H / 2 - (fy - imgH / 2) * s0;
  let tx = sx - fx * scale;
  let ty = sy - fy * scale;
  tx = Math.min(0, Math.max(W - imgW * scale, tx));
  ty = Math.min(0, Math.max(H - imgH * scale, ty));

  return (
    <AbsoluteFill style={{ background: C.baseDeep, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: imgW,
          height: imgH,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
        }}
      >
        {poses.map((p, i) => {
          const next = poses[i + 1];
          const inO = i === 0 ? 1 : interpolate(f, [p.at - 3, p.at + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const outO = next ? interpolate(f, [next.at + 4, next.at + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          const o = Math.min(inO, outO);
          if (o <= 0) return null;
          return (
            <Img
              key={p.src}
              src={staticFile(p.src)}
              style={{ position: "absolute", left: 0, top: 0, width: imgW, height: imgH, opacity: o }}
            />
          );
        })}
        <div style={{ position: "absolute", left: 0, top: 0, width: imgW, height: imgH }}>{imageLayer}</div>
      </div>
      {/* grade + vignette */}
      <AbsoluteFill style={{ background: C.base, mixBlendMode: "multiply", opacity: grade }} />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(8,17,31,0) 45%, rgba(8,17,31,0.55) 100%)",
        }}
      />
      {dim > 0 ? <AbsoluteFill style={{ background: C.baseDeep, opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};
