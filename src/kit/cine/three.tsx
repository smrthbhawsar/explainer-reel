import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { H, W } from "./tokens";

export type V3 = [number, number, number];
export type CamPose = { pos: V3; target: V3; fov: number };

/** Drives the R3F camera from a pure pose function. Place inside <ThreeCanvas>. */
export const CineCam: React.FC<{ poseAt: (f: number) => CamPose }> = ({ poseAt }) => {
  const f = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const p = poseAt(f);
    camera.fov = p.fov;
    camera.near = 1; // keeps depth precision with far = 5000 (thin layers near the ground stay visible)
    camera.far = 5000; // large sets (runways) need a long view distance; fog hides the far plane
    camera.position.set(...p.pos);
    camera.lookAt(...p.target);
    camera.updateProjectionMatrix();
  }, [f, camera, poseAt]);
  return null;
};

/** Project a world point to screen px for the same pose (for chips pinned to 3D objects). */
const _cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 600);
const _v = new THREE.Vector3();
export const project = (pose: CamPose, p: V3): { x: number; y: number; visible: boolean } => {
  _cam.fov = pose.fov;
  _cam.aspect = W / H;
  _cam.position.set(...pose.pos);
  _cam.lookAt(...pose.target);
  _cam.updateProjectionMatrix();
  _cam.updateMatrixWorld();
  _v.set(...p).project(_cam);
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, visible: _v.z < 1 };
};

/** Smooth pose interpolation between keyed poses (cubic in/out per segment). */
export const poseTrack = (keys: { f: number; pose: CamPose }[]) => (f: number): CamPose => {
  if (f <= keys[0].f) return keys[0].pose;
  const last = keys[keys.length - 1];
  if (f >= last.f) return last.pose;
  let i = 0;
  while (keys[i + 1].f < f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  let t = (f - a.f) / (b.f - a.f);
  t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mix = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
  return { pos: mix(a.pose.pos, b.pose.pos), target: mix(a.pose.target, b.pose.target), fov: a.pose.fov + (b.pose.fov - a.pose.fov) * t };
};

/** Vertical gradient sky (inside of a big sphere). */
export const SkyDome: React.FC<{ top: string; horizon: string; bottom?: string }> = ({ top, horizon, bottom }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          cTop: { value: new THREE.Color(top) },
          cHor: { value: new THREE.Color(horizon) },
          cBot: { value: new THREE.Color(bottom ?? horizon) },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 cTop; uniform vec3 cHor; uniform vec3 cBot; varying vec3 vP;
          void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(cHor, cTop, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(cHor, cBot, clamp(-h*4.0,0.0,1.0));
          gl_FragColor = vec4(c,1.0); }`,
      }),
    [top, horizon, bottom],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
};

/** Points of a circular arc (for drei <Line>). Plane: "xy" (faces camera on -z) or "xz" (horizontal). */
export const arcPoints = (
  c: V3,
  r: number,
  a0: number,
  a1: number,
  plane: "xy" | "xz" = "xy",
  n = 48,
): V3[] => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(plane === "xy" ? [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]] : [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]);
  }
  return pts;
};

/** Deterministic pseudo-random in [0,1) from an integer seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
