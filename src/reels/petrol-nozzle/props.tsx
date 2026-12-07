/**
 * Props for the petrol-nozzle-click reel (studio look). All code-built, no downloaded models.
 *
 * The nozzle is modelled in a LOCAL frame: junction J at the origin, body running along -x,
 * spout pointing down-right at -35°. The whole nozzle group is then tilted by NOZ_ANG about
 * NOZ_J (world), so the body rises to the upper-left and the spout dips steeply into the
 * glass tank neck — a tall composition that suits the 9:16 frame.
 * Use `toWorld()` to place callouts / camera targets on nozzle parts.
 *
 * Cutaway: every shell is split into a solid back half (z ≤ 0) and a glass front half
 * (z ≥ 0) whose opacity is animated, so the camera on +z sees the mechanism inside.
 */
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { CatmullRomCurve3, Color, Curve, DoubleSide, Plane, Vector3 } from "three";
import type { Vec3 } from "../../kit/three/cameraTrack";

// ---------------------------------------------------------------------------------------
// Frames and constants
// ---------------------------------------------------------------------------------------
export const NOZ_J: Vec3 = [0, 3.8, 0];
export const NOZ_ANG = (-35 * Math.PI) / 180;
const SPOUT_ANG = (-35 * Math.PI) / 180;
const DS: [number, number] = [Math.cos(SPOUT_ANG), Math.sin(SPOUT_ANG)];
const NS: [number, number] = [-DS[1], DS[0]]; // spout "up" normal (local)
export const SPOUT_LEN = 2.6;
export const PORT_T = 2.42; // sensing port position along the spout
export const NECK_T0 = 1.2; // neck mouth / bottom along the spout axis
export const NECK_T1 = 3.75;
export const NECK_R = 0.25;

export const C = {
  fuel: "#F08A3A",
  air: "#6FC3E8",
  vac: "#E5484D",
  metal: "#9AA0A8",
  metalDark: "#3A3E45",
  bright: "#D9DCE1",
  rubber: "#202226",
  glass: "#CFE6F5",
  gold: "#E9C46A",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
export const win = (f: number, a: number, b: number) => f >= a && f < b;
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Point on the spout axis (local), optionally offset along its up-normal. */
export const SP = (t: number, o = 0, z = 0): Vec3 => [DS[0] * t + NS[0] * o, DS[1] * t + NS[1] * o, z];

/** Local nozzle coords → world. */
export const toWorld = (p: Vec3): Vec3 => {
  const c = Math.cos(NOZ_ANG);
  const s = Math.sin(NOZ_ANG);
  return [NOZ_J[0] + p[0] * c - p[1] * s, NOZ_J[1] + p[0] * s + p[1] * c, NOZ_J[2] + p[2]];
};

export const PORT_W = toWorld(SP(PORT_T, 0.14));
export const TIP_W = toWorld(SP(SPOUT_LEN));
export const NECK_A = toWorld(SP(NECK_T0));
export const NECK_B = toWorld(SP(NECK_T1));
export const TANK = { cx: NECK_B[0] - 0.15, w: 1.9, h: 0.74, d: 1.4 };
/** Fuel level (world y) at which the sensing port is covered. */
export const PORT_Y = PORT_W[1] + 0.03;

/** Enables material.clippingPlanes on the renderer (needed for the fuel level in the neck). */
export const EnableClipping: React.FC = () => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};

// ---------------------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------------------
type Half = "back" | "front" | undefined;
const halfArgs = (half: Half): [number, number] =>
  half === "back" ? [Math.PI / 2, Math.PI] : half === "front" ? [-Math.PI / 2, Math.PI] : [0, Math.PI * 2];

/** Cylinder from a to b (a.z must equal b.z), radius r at a and r2 at b. */
export const Rod: React.FC<{
  a: Vec3;
  b: Vec3;
  r: number;
  r2?: number;
  half?: Half;
  seg?: number;
  children: React.ReactNode;
  castShadow?: boolean;
}> = ({ a, b, r, r2, half, seg = 40, children, castShadow }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 0.0001;
  const [ts, tl] = halfArgs(half);
  return (
    <mesh
      position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]}
      rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}
      castShadow={castShadow}
    >
      <cylinderGeometry args={[r2 ?? r, r, len, seg, 1, !!half, ts, tl]} />
      {children}
    </mesh>
  );
};

const Metal: React.FC<{ color?: string; rough?: number; side?: boolean }> = ({ color = C.metal, rough = 0.3, side }) => (
  <meshStandardMaterial color={color} metalness={0.85} roughness={rough} side={side ? DoubleSide : undefined} />
);
const Glass: React.FC<{ opacity: number; color?: string }> = ({ opacity, color = C.glass }) => (
  <meshStandardMaterial
    color={color}
    metalness={0.2}
    roughness={0.08}
    transparent
    opacity={opacity}
    depthWrite={false}
    side={DoubleSide}
  />
);
const Glow: React.FC<{ color: string; opacity?: number; k?: number; planes?: Plane[] }> = ({ color, opacity = 1, k = 1.4, planes }) => {
  const c = useMemo(() => new Color(color).multiplyScalar(k), [color, k]);
  return (
    <meshBasicMaterial
      color={c}
      transparent
      opacity={opacity}
      depthWrite={false}
      toneMapped={false}
      clippingPlanes={planes}
      side={DoubleSide}
    />
  );
};

const Tube: React.FC<{ pts: Vec3[]; r: number; children: React.ReactNode; seg?: number }> = ({ pts, r, children, seg = 64 }) => {
  const curve = useMemo(() => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, "catmullrom", 0.2), [pts]);
  return (
    <mesh>
      <tubeGeometry args={[curve, seg, r, 16, false]} />
      {children}
    </mesh>
  );
};

/** A helix along +x from x0 to x1 (the main-valve spring). */
class Helix extends Curve<Vector3> {
  constructor(
    private x0: number,
    private x1: number,
    private rad: number,
    private turns: number,
  ) {
    super();
  }
  getPoint(t: number, target = new Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return target.set(this.x0 + (this.x1 - this.x0) * t, Math.cos(a) * this.rad, Math.sin(a) * this.rad);
  }
}
const Spring: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => {
  const key = Math.round(x1 * 200) / 200;
  const curve = useMemo(() => new Helix(x0, key, 0.13, 6), [x0, key]);
  return (
    <mesh>
      <tubeGeometry args={[curve, 220, 0.018, 8, false]} />
      <Metal color="#C9CED6" rough={0.25} />
    </mesh>
  );
};

// ---------------------------------------------------------------------------------------
// Particles along a polyline (deterministic: position = function of a phase)
// ---------------------------------------------------------------------------------------
type Seg = { a: Vec3; b: Vec3; speed: number; r: number };
const makePath = (pts: Vec3[], speeds: number[], radii: number[]): { segs: Seg[]; total: number; cum: number[] } => {
  const segs: Seg[] = [];
  for (let i = 0; i + 1 < pts.length; i++) segs.push({ a: pts[i], b: pts[i + 1], speed: speeds[i], r: radii[i] });
  const cum: number[] = [0];
  for (const s of segs) cum.push(cum[cum.length - 1] + Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]) / s.speed);
  return { segs, total: cum[cum.length - 1], cum };
};
const pointAt = (p: ReturnType<typeof makePath>, u: number, i: number): { pos: Vec3; seg: number } => {
  const tt = u * p.total;
  let k = 0;
  while (k + 1 < p.segs.length && p.cum[k + 1] < tt) k++;
  const s = p.segs[k];
  const f = (tt - p.cum[k]) / (p.cum[k + 1] - p.cum[k]);
  const dx = s.b[0] - s.a[0];
  const dy = s.b[1] - s.a[1];
  const L = Math.hypot(dx, dy) || 1;
  // perpendicular offset inside the pipe: in-plane normal + z
  const ang = hash(i + 0.5) * Math.PI * 2;
  const rr = Math.sqrt(hash(i + 7.1)) * s.r;
  const nx = -dy / L;
  const ny = dx / L;
  return {
    pos: [
      s.a[0] + dx * f + nx * Math.cos(ang) * rr,
      s.a[1] + dy * f + ny * Math.cos(ang) * rr,
      s.a[2] + (s.b[2] - s.a[2]) * f + Math.sin(ang) * rr,
    ],
    seg: k,
  };
};

const FUEL_PATH = makePath(
  [[-2.6, 0, 0], [-0.6, 0, 0], [-0.12, 0, 0], [0, 0, 0], SP(SPOUT_LEN), SP(NECK_T1)],
  [1, 1.7, 4.2, 2.6, 2.6],
  [0.16, 0.11, 0.06, 0.07, 0.05],
);
const AIR_PATH = makePath(
  [SP(PORT_T, 0.24), SP(PORT_T, 0.07), SP(0.35, 0.07), [0.1, 0.24, 0], [-0.1, 0.36, 0], [-0.06, 0.3, 0], [-0.06, 0.08, 0], [0.02, 0, 0]],
  [1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0],
);

const Particles: React.FC<{
  path: ReturnType<typeof makePath>;
  n: number;
  phase: number;
  size: number;
  color: string;
  opacity: number;
  /** hide particles whose WORLD y is below this (submerged in the tank neck) */
  hideBelowY?: number;
  /** hide particles on/after this segment index (e.g. the free-falling stream once the valve shuts) */
  maxSeg?: number;
}> = ({ path, n, phase, size, color, opacity, hideBelowY, maxSeg }) => {
  if (opacity <= 0.01) return null;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = (((i + hash(i) * 0.6) / n + phase / path.total) % 1 + 1) % 1;
    const { pos, seg } = pointAt(path, u, i);
    if (maxSeg !== undefined && seg >= maxSeg) continue;
    if (hideBelowY !== undefined && toWorld(pos)[1] < hideBelowY) continue;
    items.push(
      <mesh key={i} position={pos}>
        <sphereGeometry args={[size * (0.75 + 0.5 * hash(i + 3)), 10, 8]} />
        <Glow color={color} opacity={opacity} k={1.6} />
      </mesh>,
    );
  }
  return <>{items}</>;
};

// ---------------------------------------------------------------------------------------
// The nozzle
// ---------------------------------------------------------------------------------------
export type NozzleState = {
  /** 0 = closed metal shell, 1 = cutaway (front half invisible) */
  cut: number;
  /** cumulative fuel / air flow phases (world units travelled) */
  fuelPhase: number;
  airPhase: number;
  flow: number; // 0..1 fuel flowing
  air: number; // 0..1 air drawn in through the port
  vac: number; // 0..1 vacuum spike in the chamber (red)
  diaph: number; // 0..1 diaphragm pulled up
  latch: number; // 0..1 latch released (lever pivot dropped)
  valve: number; // 0..1 main valve closed
  venturi: number; // 0..1 highlight of the throat
  tube: number; // 0..1 highlight of the air tube
  port: number; // 0..1 highlight of the sensing port
  level: number; // world y of the fuel surface (for hiding the stream)
};

export const Nozzle: React.FC<{ s: NozzleState; frame: number }> = ({ s, frame }) => {
  const front = 1 - s.cut;
  const frontOpacity = 0.06 + 0.94 * front;
  const FrontMat = front > 0.98 ? <Metal /> : <Glass opacity={frontOpacity * 0.9} color={C.metal} />;

  // Valve + lever kinematics (local)
  const SEAT_X = -1.42;
  const gap = 0.17 * (1 - s.valve);
  const popX = SEAT_X + 0.03 + gap;
  const LEVER_Y = -0.6;
  const handX = -2.05;
  const pivotX = -0.25;
  const pivotY = LEVER_Y - 0.28 * s.latch;
  const leverAt = (x: number) => LEVER_Y + (pivotY - LEVER_Y) * ((x - handX) / (pivotX - handX));
  const stemX = popX + 0.03;
  const lift = 0.07 * s.diaph;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.35);

  return (
    <group position={NOZ_J} rotation={[0, 0, NOZ_ANG]}>
      {/* ---- Shells ---- */}
      <Rod a={[-2.2, 0, 0]} b={[0, 0, 0]} r={0.34} half="back">
        <Metal side />
      </Rod>
      <Rod a={[-2.2, 0, 0]} b={[0, 0, 0]} r={0.34} half="front">
        {FrontMat}
      </Rod>
      <mesh>
        <sphereGeometry args={[0.34, 32, 16, Math.PI, Math.PI]} />
        <Metal side />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.34, 32, 16, 0, Math.PI]} />
        {FrontMat}
      </mesh>
      <Rod a={SP(0)} b={SP(SPOUT_LEN)} r={0.15} r2={0.13} half="back">
        <Metal side />
      </Rod>
      <Rod a={SP(0)} b={SP(SPOUT_LEN)} r={0.15} r2={0.13} half="front">
        {FrontMat}
      </Rod>
      <mesh position={SP(SPOUT_LEN)} rotation={[0, 0, SPOUT_ANG + Math.PI / 2]}>
        <torusGeometry args={[0.13, 0.018, 10, 40]} />
        <Metal color={C.bright} />
      </mesh>
      {/* spout collar */}
      <Rod a={SP(0.25)} b={SP(0.5)} r={0.18}>
        <Metal color={C.metalDark} />
      </Rod>
      {/* inlet swivel */}
      <Rod a={[-2.6, 0, 0]} b={[-2.2, 0, 0]} r={0.27}>
        <Metal color={C.metalDark} rough={0.4} />
      </Rod>
      {/* chamber housing on top */}
      <Rod a={[-0.25, 0.22, 0]} b={[-0.25, 0.62, 0]} r={0.32} half="back">
        <Metal side />
      </Rod>
      <Rod a={[-0.25, 0.22, 0]} b={[-0.25, 0.62, 0]} r={0.32} half="front">
        {FrontMat}
      </Rod>
      <mesh position={[-0.25, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.32, 40]} />
        <Metal color={C.metalDark} />
      </mesh>

      {/* ---- Hose ---- */}
      <Tube pts={[[-2.6, 0, 0], [-3.2, 0.1, 0], [-3.9, 0.6, -0.4], [-4.4, 1.6, -1.0], [-4.6, 3.2, -1.5]]} r={0.21}>
        <meshStandardMaterial color={C.rubber} roughness={0.55} metalness={0.1} />
      </Tube>

      {/* ---- Hand guard ---- */}
      <Tube pts={[[-2.15, -0.28, 0], [-2.12, -0.95, 0], [-1.2, -1.08, 0], [-0.2, -0.98, 0], [0.08, -0.3, 0]]} r={0.045}>
        <Metal color={C.metalDark} rough={0.35} />
      </Tube>

      {/* ---- Fuel channel ---- */}
      <Rod a={[-2.6, 0, 0]} b={[-0.6, 0, 0]} r={0.2}>
        <Glow color={C.fuel} opacity={0.22 + 0.2 * s.flow} k={1} />
      </Rod>
      <Rod a={[-0.6, 0, 0]} b={[-0.12, 0, 0]} r={0.2} r2={0.085}>
        <Glow color={C.fuel} opacity={0.22 + 0.2 * s.flow} k={1} />
      </Rod>
      <Rod a={[-0.12, 0, 0]} b={[0, 0, 0]} r={0.085}>
        <Glow color={C.fuel} opacity={0.3 + 0.25 * s.flow} k={1} />
      </Rod>
      <Rod a={SP(0)} b={SP(SPOUT_LEN)} r={0.085} r2={0.1}>
        <Glow color={C.fuel} opacity={0.18 + 0.2 * s.flow} k={1} />
      </Rod>
      {/* venturi insert (cone) + throat ring */}
      <Rod a={[-0.62, 0, 0]} b={[-0.1, 0, 0]} r={0.235} r2={0.11} half="back">
        <Metal color={C.metalDark} side />
      </Rod>
      <mesh position={[-0.08, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.1, 0.022, 10, 40]} />
        <Glow color={C.air} opacity={0.25 + 0.75 * s.venturi} k={1.2 + s.venturi} />
      </mesh>

      {/* ---- Main valve: seat, poppet, spring ---- */}
      <mesh position={[SEAT_X, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.19, 0.03, 12, 40]} />
        <Metal color={C.bright} />
      </mesh>
      <Rod a={[popX, 0, 0]} b={[popX + 0.06, 0, 0]} r={0.18}>
        <Metal color={C.bright} rough={0.2} />
      </Rod>
      <Spring x0={popX + 0.06} x1={-0.72} />
      <mesh position={[-0.7, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.16, 0.025, 10, 40]} />
        <Metal color={C.metalDark} />
      </mesh>
      {/* valve stem down to the lever */}
      <Rod a={[stemX, 0, -0.05]} b={[stemX, leverAt(stemX) + 0.05, -0.05]} r={0.025}>
        <Metal color={C.bright} />
      </Rod>

      {/* ---- Lever (trigger) ---- */}
      <Rod a={[handX, LEVER_Y, 0]} b={[pivotX, pivotY, 0]} r={0.055} seg={16}>
        <Metal color={C.bright} rough={0.35} />
      </Rod>
      {/* latch plunger: body → pivot */}
      <Rod a={[pivotX, -0.3, -0.02]} b={[pivotX, pivotY, -0.02]} r={0.045}>
        <Metal color={C.metalDark} />
      </Rod>
      {/* latch balls: hold the plunger until the stem lifts */}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[pivotX + k * (0.08 - 0.035 * s.latch), -0.36 + 0.05 * s.latch, -0.02]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <meshStandardMaterial
            color={s.latch > 0.5 ? C.vac : C.gold}
            emissive={s.latch > 0.5 ? C.vac : C.gold}
            emissiveIntensity={0.3 + 0.6 * s.latch}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
      ))}
      {/* diaphragm stem: chamber → latch (behind the channel) */}
      <Rod a={[pivotX + 0.12, 0.44 + lift, -0.24]} b={[pivotX + 0.12, -0.33 + lift, -0.24]} r={0.02}>
        <Metal color={C.bright} />
      </Rod>

      {/* ---- Vacuum chamber + diaphragm ---- */}
      <Rod a={[-0.25, 0.25, 0]} b={[-0.25, 0.42, 0]} r={0.28}>
        <Glow
          color={s.vac > 0.05 ? C.vac : C.air}
          opacity={0.12 + 0.55 * s.vac + 0.1 * s.air}
          k={1.2 + s.vac * (1 + 0.6 * pulse)}
        />
      </Rod>
      <mesh position={[-0.25, 0.44 + lift * 0.6, 0]} scale={[0.29, 0.025 + 0.07 * s.diaph, 0.29]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial
          color={C.rubber}
          emissive={C.vac}
          emissiveIntensity={0.9 * s.diaph * s.vac}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* ---- Air line: port → tube → chamber → venturi ---- */}
      <Tube pts={[SP(PORT_T, 0.07, 0.02), SP(1.4, 0.07, 0.02), SP(0.35, 0.07, 0.02), [0.1, 0.24, 0.02], [-0.1, 0.36, 0.02]]} r={0.024}>
        <Glow color={C.air} opacity={0.35 + 0.6 * s.tube} k={1 + 0.8 * s.tube} />
      </Tube>
      <Rod a={SP(PORT_T, 0.07, 0.02)} b={SP(PORT_T, 0.15, 0.02)} r={0.024}>
        <Glow color={C.air} opacity={0.35 + 0.6 * s.tube} k={1 + 0.8 * s.tube} />
      </Rod>
      <Rod a={[-0.06, 0.08, 0]} b={[-0.06, 0.3, 0]} r={0.02}>
        <Glow color={C.air} opacity={0.3 + 0.5 * s.venturi} k={1.2} />
      </Rod>
      {/* sensing port (hole on the spout tip) */}
      <mesh position={SP(PORT_T, 0.15, 0.02)} rotation={[0, 0, SPOUT_ANG]}>
        <torusGeometry args={[0.04, 0.012, 8, 24]} />
        <Glow color={s.vac > 0.3 && s.air < 0.1 ? C.vac : C.air} opacity={0.5 + 0.5 * s.port} k={1.4 + 1.2 * s.port} />
      </mesh>

      {/* ---- Moving particles ---- */}
      <Particles path={FUEL_PATH} n={70} phase={s.fuelPhase} size={0.032} color={C.fuel} opacity={Math.max(0.35, s.flow)} hideBelowY={s.level} maxSeg={s.flow < 0.5 ? 4 : undefined} />
      <Particles path={AIR_PATH} n={26} phase={s.airPhase} size={0.022} color={C.air} opacity={s.air} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------
// Tank + glass filler neck (world coords) with fuel level and foam
// ---------------------------------------------------------------------------------------
export const TankNeck: React.FC<{ level: number; foamTop: number; frame: number }> = ({ level, foamTop, frame }) => {
  const plane = useMemo(() => [new Plane(new Vector3(0, -1, 0), level)], [level]);
  const tankFuel = Math.max(0.02, Math.min(level, TANK.h - 0.02));
  const ax = NECK_B[0] - NECK_A[0];
  const ay = NECK_B[1] - NECK_A[1];
  const foam: React.ReactNode[] = [];
  if (foamTop > level + 0.01) {
    for (let k = 0; k < 80; k++) {
      const y = level + (foamTop - level) * hash(k + 11);
      const t = (y - NECK_A[1]) / ay;
      const cx = NECK_A[0] + ax * t;
      const ang = hash(k + 3) * Math.PI * 2 + frame * 0.04 * (hash(k) - 0.5);
      const rr = Math.sqrt(hash(k + 5)) * (NECK_R - 0.05);
      const wob = 0.015 * Math.sin(frame * 0.3 + k);
      foam.push(
        <mesh key={k} position={[cx + Math.cos(ang) * rr, y + wob, Math.sin(ang) * rr]}>
          <sphereGeometry args={[0.022 + 0.026 * hash(k + 9), 12, 10]} />
          <meshStandardMaterial color="#FFF3E0" emissive="#FFD9A8" emissiveIntensity={0.35} transparent opacity={0.85} roughness={0.4} />
        </mesh>,
      );
    }
  }
  return (
    <group>
      {/* tank */}
      <mesh position={[TANK.cx, TANK.h / 2, 0]}>
        <boxGeometry args={[TANK.w, TANK.h, TANK.d]} />
        <Glass opacity={0.16} />
      </mesh>
      <mesh position={[TANK.cx, TANK.h / 2, 0]}>
        <boxGeometry args={[TANK.w + 0.01, TANK.h + 0.01, TANK.d + 0.01]} />
        <meshBasicMaterial color={C.glass} wireframe transparent opacity={0.25} />
      </mesh>
      <mesh position={[TANK.cx, tankFuel / 2, 0]}>
        <boxGeometry args={[TANK.w - 0.04, tankFuel, TANK.d - 0.04]} />
        <Glow color={C.fuel} opacity={0.45} k={0.9} />
      </mesh>
      {/* neck: glass tube + clipped fuel column */}
      <Rod a={NECK_A} b={NECK_B} r={NECK_R}>
        <Glass opacity={0.2} />
      </Rod>
      <Rod a={NECK_A} b={NECK_B} r={NECK_R - 0.015}>
        <Glow color={C.fuel} opacity={0.55} k={0.95} planes={plane} />
      </Rod>
      {/* filler mouth rim */}
      <mesh position={NECK_A} rotation={[0, 0, Math.atan2(ay, ax) + Math.PI / 2]}>
        <torusGeometry args={[NECK_R + 0.02, 0.035, 10, 40]} />
        <Metal color={C.metalDark} />
      </mesh>
      {/* fuel surface ring inside the neck (reads as the rising level) */}
      {level > NECK_B[1] && level < NECK_A[1] && (
        <mesh
          position={[NECK_A[0] + ax * ((level - NECK_A[1]) / ay), level, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1 / Math.abs(Math.sin(Math.atan2(ay, ax))), 1, 1]}
        >
          <circleGeometry args={[(NECK_R - 0.015) * 0.98, 40]} />
          <Glow color="#FFC58A" opacity={0.55} k={1.1} />
        </mesh>
      )}
      {foam}
    </group>
  );
};
