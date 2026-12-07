/**
 * Props for the laptop-xray reel (studio look). All code-built, no downloaded models.
 * Units ≈ metres. Belt top is y = BELT_Y; the backpack lies flat on it, back panel up
 * (so the laptop compartment is the TOP layer and anything below it is in its shadow).
 */
import { RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AdditiveBlending, CatmullRomCurve3, Color, DoubleSide, Plane, Shape, Vector2, Vector3 } from "three";
import type { Vec3 } from "../../kit/three/cameraTrack";
import { useCanvasTexture } from "../../kit/three/canvasTexture";

export const BELT_Y = 0.5;
export const X_SCAN = 0; // set A: classic X-ray scanner
export const X_DUAL = 8; // set B: dual-energy bench + colour samples
export const X_LAP = 19.5; // set C: exploded laptop
export const X_CT = 28; // set D: CT gantry

export const XC = {
  organic: "#FF9A3C",
  mixed: "#3EE07F",
  metal: "#3D8BFF",
  dense: "#081129",
  low: "#B48CFF",
  high: "#E9F6FF",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
export const win = (f: number, a: number, b: number) => f >= a && f < b;
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Enables material.clippingPlanes on the renderer (needed for the scan-line split). */
export const EnableClipping: React.FC = () => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};

const ALU = { color: "#B9BEC6", metalness: 0.9, roughness: 0.28 };

/** Glowing false-colour material used for everything seen "through" the X-ray. */
export const XMat: React.FC<{ color: string; opacity?: number; glow?: number; planes?: Plane[]; additive?: boolean }> = ({
  color,
  opacity = 0.85,
  glow = 1.1,
  planes,
  additive = true,
}) => {
  const c = useMemo(() => new Color(color).multiplyScalar(glow), [color, glow]);
  return (
    <meshBasicMaterial
      color={c}
      transparent
      opacity={opacity}
      depthWrite={false}
      toneMapped={false}
      blending={additive ? AdditiveBlending : undefined}
      clippingPlanes={planes}
      side={DoubleSide}
    />
  );
};

// ---------------------------------------------------------------------------------------
// Small shapes
// ---------------------------------------------------------------------------------------
const bladeShape = (() => {
  const s = new Shape();
  s.moveTo(0, 0);
  s.lineTo(0.13, 0);
  s.lineTo(0.17, 0.045);
  s.lineTo(0.03, 0.045);
  s.closePath();
  return s;
})();

/** Utility knife: metal blade + plastic handle, lying flat (in the x-z plane). */
export const Blade: React.FC<{ xray?: boolean; opacity?: number; planes?: Plane[] }> = ({ xray = true, opacity = 1, planes }) => (
  <group rotation={[-Math.PI / 2, 0, 0.3]}>
    <mesh position={[-0.02, -0.022, 0]}>
      <extrudeGeometry args={[bladeShape, { depth: 0.008, bevelEnabled: false }]} />
      {xray ? <XMat color={XC.metal} opacity={opacity} glow={2.2} planes={planes} /> : <meshStandardMaterial color="#D8DCE2" metalness={1} roughness={0.2} transparent opacity={opacity} />}
    </mesh>
    <mesh position={[-0.11, 0, 0.004]}>
      <boxGeometry args={[0.16, 0.05, 0.03]} />
      {xray ? <XMat color={XC.organic} opacity={0.6 * opacity} planes={planes} /> : <meshStandardMaterial color="#E8732C" roughness={0.5} transparent opacity={opacity} />}
    </mesh>
  </group>
);

export const Keys: React.FC<{ xray?: boolean; opacity?: number; planes?: Plane[] }> = ({ xray = true, opacity = 1, planes }) => {
  const mat = xray ? <XMat color={XC.metal} opacity={opacity} glow={2} planes={planes} /> : <meshStandardMaterial color="#C9A75A" metalness={1} roughness={0.25} transparent opacity={opacity} />;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.045, 0.008, 12, 32]} />
        {mat}
      </mesh>
      {[0.5, -0.4].map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.1, 0, 0]}>
            <boxGeometry args={[0.12, 0.01, 0.028]} />
            {mat}
          </mesh>
          <mesh position={[0.045 + 0.012, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.012, 24]} />
            {mat}
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Plastic bottle lying along x. */
export const Bottle: React.FC<{ xray?: boolean; opacity?: number; planes?: Plane[]; length?: number; r?: number }> = ({
  xray = true,
  opacity = 1,
  planes,
  length = 0.5,
  r = 0.075,
}) => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <mesh>
      <capsuleGeometry args={[r, length - 2 * r, 8, 24]} />
      {xray ? <XMat color={XC.organic} opacity={0.75 * opacity} planes={planes} /> : <meshPhysicalMaterial color="#8FD3F0" roughness={0.1} transmission={0.6} thickness={0.1} transparent opacity={opacity} />}
    </mesh>
    <mesh position={[0, length / 2 + 0.02, 0]}>
      <cylinderGeometry args={[0.032, 0.032, 0.05, 20]} />
      {xray ? <XMat color={XC.mixed} opacity={opacity} planes={planes} /> : <meshStandardMaterial color="#2F6BFF" transparent opacity={opacity} />}
    </mesh>
  </group>
);

export const GlassJar: React.FC<{ xray?: boolean; opacity?: number; planes?: Plane[]; scale?: number }> = ({ xray = true, opacity = 1, planes, scale = 1 }) => {
  const pts = useMemo(
    () => [
      [0, 0],
      [0.07, 0],
      [0.08, 0.02],
      [0.08, 0.12],
      [0.05, 0.15],
      [0.03, 0.17],
      [0.03, 0.2],
    ].map(([x, y]) => new Vector2(x, y)),
    [],
  );
  return (
    <group scale={scale}>
      <mesh>
        <latheGeometry args={[pts, 40]} />
        {xray ? <XMat color={XC.mixed} opacity={0.8 * opacity} planes={planes} /> : <meshPhysicalMaterial color="#CFE9E2" roughness={0.05} transmission={0.8} thickness={0.2} transparent opacity={opacity} />}
      </mesh>
      <mesh position={[0, 0.215, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 20]} />
        {xray ? <XMat color={XC.metal} opacity={opacity} planes={planes} /> : <meshStandardMaterial color="#B9BEC6" metalness={0.9} roughness={0.3} transparent opacity={opacity} />}
      </mesh>
    </group>
  );
};

export const Apple: React.FC<{ xray?: boolean; opacity?: number }> = ({ xray = true, opacity = 1 }) => (
  <mesh scale={[1, 0.9, 1]}>
    <sphereGeometry args={[0.09, 40, 24]} />
    {xray ? <XMat color={XC.organic} opacity={0.8 * opacity} /> : <meshStandardMaterial color="#C8352E" roughness={0.45} transparent opacity={opacity} />}
  </mesh>
);

// ---------------------------------------------------------------------------------------
// Backpack (normal + X-ray views)
// ---------------------------------------------------------------------------------------
export const BAG = { len: 1.4, h: 0.36, wid: 0.95 };
export const LAPTOP_IN: Vec3 = [0.08, 0.28, -0.04];
export const BLADE_IN: Vec3 = [0.12, 0.07, -0.05];
export const KEYS_IN: Vec3 = [-0.5, 0.12, -0.22];

const strapCurve = (z: number) =>
  new CatmullRomCurve3([
    new Vector3(0.6, BAG.h - 0.01, z * 0.8),
    new Vector3(0.35, BAG.h + 0.05, z),
    new Vector3(-0.05, BAG.h + 0.06, z * 1.05),
    new Vector3(-0.4, BAG.h + 0.03, z * 1.15),
    new Vector3(-0.62, BAG.h - 0.02, z * 1.2),
  ]);

const BagShell: React.FC<{ planes?: Plane[]; opacity: number }> = ({ planes, opacity }) => {
  const curves = useMemo(() => [strapCurve(0.24), strapCurve(-0.24)], []);
  if (opacity <= 0.01) return null;
  const t = opacity < 0.99;
  return (
    <group>
      <RoundedBox args={[BAG.len, BAG.h, BAG.wid]} radius={0.14} smoothness={6} position={[0, BAG.h / 2, 0]}>
        <meshStandardMaterial color="#323843" roughness={0.82} side={DoubleSide} clippingPlanes={planes} transparent={t} opacity={opacity} />
      </RoundedBox>
      {/* back-panel padding */}
      <RoundedBox args={[1.05, 0.05, 0.7]} radius={0.025} smoothness={4} position={[0.02, BAG.h - 0.005, 0]}>
        <meshStandardMaterial color="#262A31" roughness={0.9} clippingPlanes={planes} transparent={t} opacity={opacity} />
      </RoundedBox>
      {curves.map((c, i) => (
        <mesh key={i} scale={[1, 0.55, 1]} position={[0, BAG.h * 0.45, 0]}>
          <tubeGeometry args={[c, 48, 0.055, 12, false]} />
          <meshStandardMaterial color="#1C1F24" roughness={0.75} clippingPlanes={planes} transparent={t} opacity={opacity} />
        </mesh>
      ))}
      {/* buckles + zip pulls in the accent colour */}
      {[0.24, -0.24].map((z) => (
        <mesh key={z} position={[-0.3, BAG.h + 0.035, z * 1.12]}>
          <boxGeometry args={[0.06, 0.02, 0.09]} />
          <meshStandardMaterial color="#E8732C" roughness={0.4} clippingPlanes={planes} transparent={t} opacity={opacity} />
        </mesh>
      ))}
      <mesh position={[0.72, BAG.h * 0.6, 0]}>
        <torusGeometry args={[0.1, 0.022, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#1C1F24" roughness={0.7} clippingPlanes={planes} transparent={t} opacity={opacity} />
      </mesh>
      <mesh position={[0, BAG.h * 0.55, BAG.wid / 2 + 0.004]}>
        <boxGeometry args={[1.15, 0.018, 0.012]} />
        <meshStandardMaterial color="#E8732C" roughness={0.4} clippingPlanes={planes} transparent={t} opacity={opacity} />
      </mesh>
    </group>
  );
};

/** The laptop as the X-ray sees it: `clarity` 0 = dense black-blue wall, 1 = scanned alone (internals readable). */
export const LaptopXray: React.FC<{ clarity?: number; planes?: Plane[]; opacity?: number; ghost?: boolean }> = ({
  clarity = 0,
  planes,
  opacity = 1,
  ghost = false,
}) => {
  if (ghost)
    return (
      <mesh>
        <boxGeometry args={[0.82, 0.05, 0.6]} />
        <meshBasicMaterial color={XC.metal} wireframe transparent opacity={0.6 * opacity} toneMapped={false} />
      </mesh>
    );
  if (clarity < 0.5)
    return (
      <group>
        <mesh>
          <boxGeometry args={[0.82, 0.05, 0.6]} />
          <meshBasicMaterial color={XC.dense} clippingPlanes={planes} transparent={opacity < 1} opacity={opacity} />
        </mesh>
        <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.84, 0.62]} />
          <meshBasicMaterial color={XC.dense} clippingPlanes={planes} transparent opacity={0.9 * opacity} />
        </mesh>
      </group>
    );
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.82, 0.05, 0.6]} />
        <XMat color={XC.metal} opacity={0.35 * opacity} glow={1.2} planes={planes} />
      </mesh>
      {[-0.27, 0, 0.27].map((x) =>
        [-0.12, 0.12].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0, z + 0.1]}>
            <boxGeometry args={[0.22, 0.03, 0.18]} />
            <XMat color={XC.mixed} opacity={0.6 * opacity} planes={planes} />
          </mesh>
        )),
      )}
      <mesh position={[-0.2, 0.01, -0.2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 24]} />
        <XMat color={XC.metal} opacity={0.9 * opacity} glow={2} planes={planes} />
      </mesh>
    </group>
  );
};

export type BagState = {
  /** World-x of the scan line: x < split is seen through the X-ray, x > split looks normal. null = no split. */
  split?: number | null;
  /** 0 = normal bag, 1 = X-ray view (used when split is null). */
  xray?: number;
  /** 0..1 flattens the X-ray contents onto the belt ("ek flat image mein dab jaata hai"). */
  squash?: number;
  /** 0..1 lifts the laptop out to `laptopTo` (local). */
  laptopOut?: number;
  laptopTo?: Vec3;
  laptopClarity?: number;
  laptopGhost?: boolean;
  /** 0..1 contents fly apart (CT "virtual unpacking"). */
  explode?: number;
  /** Extra glow ring around the blade (found it). */
  bladeFound?: number;
};

export const Backpack: React.FC<{ position: Vec3; rotY?: number; state: BagState }> = ({ position, rotY = 0, state }) => {
  const { split = null, xray = 0, squash = 0, laptopOut = 0, laptopTo = [-2.2, 0.06, 0], laptopClarity = 0, laptopGhost = false, explode = 0, bladeFound = 0 } = state;
  const planes = useMemo(() => {
    if (split === null) return { normal: undefined, xray: undefined };
    return { normal: [new Plane(new Vector3(1, 0, 0), -split)], xray: [new Plane(new Vector3(-1, 0, 0), split)] };
  }, [split]);
  const shellOpacity = split !== null ? 1 : 1 - xray;
  const xOpacity = split !== null ? 1 : xray;
  const ex = (p: Vec3, k = 1): Vec3 => [p[0] * (1 + explode * 1.6 * k), p[1] + explode * 0.25 * k, p[2] * (1 + explode * 2.2 * k)];
  // laptop path: up and over, then down into the tray
  const lt = smooth(laptopOut);
  const lap: Vec3 = [
    LAPTOP_IN[0] + (laptopTo[0] - LAPTOP_IN[0]) * lt,
    LAPTOP_IN[1] + (laptopTo[1] - LAPTOP_IN[1]) * lt + Math.sin(Math.PI * lt) * 0.9,
    LAPTOP_IN[2] + (laptopTo[2] - LAPTOP_IN[2]) * lt,
  ];
  const lapLocal = laptopOut > 0 ? lap : ex(LAPTOP_IN, 1.4);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <BagShell planes={planes.normal} opacity={shellOpacity} />
      {xOpacity > 0.01 && (
        <group scale={[1, 1 - 0.93 * squash, 1]}>
          {/* fabric haze */}
          <RoundedBox args={[BAG.len, BAG.h, BAG.wid]} radius={0.14} smoothness={4} position={[0, BAG.h / 2, 0]}>
            <XMat color={XC.organic} opacity={0.1 * xOpacity * (1 - explode)} glow={1} planes={planes.xray} />
          </RoundedBox>
          {/* clothes (organic) */}
          <mesh position={ex([0.1, 0.08, -0.04], 0.3)}>
            <boxGeometry args={[0.9, 0.1, 0.62]} />
            <XMat color={XC.organic} opacity={0.22 * xOpacity} planes={planes.xray} />
          </mesh>
          <group position={ex(BLADE_IN, 0.6)}>
            <Blade opacity={xOpacity} planes={planes.xray} />
            {bladeFound > 0.01 && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
                <ringGeometry args={[0.16 + 0.04 * bladeFound, 0.18 + 0.04 * bladeFound, 48]} />
                <meshBasicMaterial color="#E5484D" transparent opacity={bladeFound} toneMapped={false} />
              </mesh>
            )}
          </group>
          <group position={ex([0.1, 0.1, 0.36])}>
            <Bottle opacity={xOpacity} planes={planes.xray} length={0.55} />
          </group>
          <group position={ex(KEYS_IN)}>
            <Keys opacity={xOpacity} planes={planes.xray} />
          </group>
          <group position={ex([-0.5, 0.11, 0.1])} rotation={[0, 0, Math.PI / 2]}>
            <GlassJar opacity={xOpacity} planes={planes.xray} scale={0.75} />
          </group>
          <group position={ex([-0.47, 0.08, 0.34])}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.07, 0.012, 10, 40]} />
              <XMat color={XC.mixed} opacity={xOpacity} planes={planes.xray} />
            </mesh>
            <mesh position={[0.11, 0, 0]}>
              <boxGeometry args={[0.08, 0.05, 0.07]} />
              <XMat color={XC.mixed} opacity={xOpacity} planes={planes.xray} />
            </mesh>
          </group>
          <mesh position={ex([0.59, 0.1, -0.16])}>
            <boxGeometry args={[0.16, 0.12, 0.3]} />
            <XMat color={XC.organic} opacity={0.7 * xOpacity} planes={planes.xray} />
          </mesh>
          {laptopOut <= 0 && (
            <group position={lapLocal}>
              <LaptopXray clarity={laptopClarity} planes={planes.xray} opacity={xOpacity} />
            </group>
          )}
        </group>
      )}
      {laptopOut > 0 && (
        <group position={lap}>
          <LaptopXray clarity={laptopClarity} ghost={laptopGhost} opacity={laptopGhost ? 1 - lt * 0.3 : 1} />
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------------------
// Set A — conveyor + cut-away X-ray tunnel
// ---------------------------------------------------------------------------------------
export const Belt: React.FC<{ x: number; len: number; frame: number }> = ({ x, len, frame }) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, BELT_Y / 2, 0]} receiveShadow castShadow>
      <boxGeometry args={[len, BELT_Y, 1.6]} />
      <meshStandardMaterial color="#17191D" roughness={0.85} />
    </mesh>
    {/* moving tread lines */}
    {Array.from({ length: Math.floor(len / 0.35) }, (_, i) => {
      const off = ((i * 0.35 + frame * 0.012) % len) - len / 2;
      return (
        <mesh key={i} position={[off, BELT_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.025, 1.5]} />
          <meshStandardMaterial color="#25282E" roughness={0.9} />
        </mesh>
      );
    })}
    {[0.82, -0.82].map((z) => (
      <mesh key={z} position={[0, BELT_Y + 0.03, z]}>
        <boxGeometry args={[len, 0.1, 0.06]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
    ))}
  </group>
);

export const Tunnel: React.FC<{ beamX: number; beamOn: number; fan: number }> = ({ beamX, beamOn, fan }) => {
  const H = 2.5;
  return (
    <group position={[X_SCAN, 0, 0]}>
      {[-1.45, 1.45].map((x) => (
        <group key={x}>
          {[-1.0, 1.0].map((z) => (
            <mesh key={z} position={[x, H / 2, z]} castShadow>
              <boxGeometry args={[0.14, H, 0.14]} />
              <meshStandardMaterial color="#2C3037" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[x, H, 0]}>
            <boxGeometry args={[0.16, 0.16, 2.16]} />
            <meshStandardMaterial color="#2C3037" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* glowing portal edge */}
          <mesh position={[x, H - 0.09, 0]}>
            <boxGeometry args={[0.17, 0.02, 2.0]} />
            <meshStandardMaterial color="#E8732C" emissive="#E8732C" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, H / 2, -1.06]}>
        <boxGeometry args={[2.9, H, 0.05]} />
        <meshStandardMaterial color="#1E2126" metalness={0.3} roughness={0.6} />
      </mesh>
      {/* rail + source carriage */}
      {[-0.25, 0.25].map((z) => (
        <mesh key={z} position={[0, H + 0.02, z]}>
          <boxGeometry args={[2.9, 0.05, 0.05]} />
          <meshStandardMaterial {...ALU} />
        </mesh>
      ))}
      <group position={[beamX, H - 0.12, 0]}>
        <mesh>
          <boxGeometry args={[0.32, 0.22, 0.62]} />
          <meshStandardMaterial color="#3A3E45" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.115, 0]}>
          <boxGeometry args={[0.06, 0.01, 0.5]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
      </group>
      {beamOn > 0.01 && (
        <group position={[beamX, (H - 0.24 + BELT_Y) / 2, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.7, H - 0.24 - BELT_Y]} />
            <meshBasicMaterial color={new Color(XC.low).multiplyScalar(1.4)} transparent opacity={0.1 * beamOn} side={DoubleSide} depthWrite={false} toneMapped={false} blending={AdditiveBlending} />
          </mesh>
          <mesh position={[0, -(H - 0.24 - BELT_Y) / 2 + 0.01, 0]}>
            <boxGeometry args={[0.02, 0.02, 1.6]} />
            <meshBasicMaterial color={new Color("#FFFFFF").multiplyScalar(2)} toneMapped={false} transparent opacity={beamOn} />
          </mesh>
        </group>
      )}
      {fan > 0.01 && <FanBeam from={[0, H - 0.24, 0]} toY={BELT_Y + 0.01} halfWidth={0.95} opacity={fan} />}
    </group>
  );
};

/** A single-viewpoint fan of rays in the x-y plane (source on top → belt). */
export const FanBeam: React.FC<{ from: Vec3; toY: number; halfWidth: number; opacity: number; rays?: number }> = ({ from, toY, halfWidth, opacity, rays = 9 }) => (
  <group>
    {Array.from({ length: rays }, (_, i) => {
      const x = -halfWidth + (2 * halfWidth * i) / (rays - 1);
      const a = new Vector3(...from);
      const b = new Vector3(from[0] + x, toY, from[2]);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = a.distanceTo(b);
      const ang = Math.atan2(b.x - a.x, a.y - b.y);
      return (
        <mesh key={i} position={mid} rotation={[0, 0, ang]}>
          <cylinderGeometry args={[0.008, 0.008, len, 6]} />
          <meshBasicMaterial color={new Color(XC.low).multiplyScalar(2)} transparent opacity={0.8 * opacity} toneMapped={false} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

export const Tray: React.FC<{ position: Vec3; opacity?: number }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.01, 0]}>
      <boxGeometry args={[1.1, 0.02, 0.85]} />
      <meshStandardMaterial color="#5A606A" roughness={0.6} />
    </mesh>
    {(
      [
        [0, 0.07, 0.42, 1.1, 0.03],
        [0, 0.07, -0.42, 1.1, 0.03],
      ] as const
    ).map(([x, y, z, w, d], i) => (
      <mesh key={i} position={[x, y, z]}>
        <boxGeometry args={[w, 0.12, d]} />
        <meshStandardMaterial color="#5A606A" roughness={0.6} />
      </mesh>
    ))}
    {[0.55, -0.55].map((x) => (
      <mesh key={x} position={[x, 0.07, 0]}>
        <boxGeometry args={[0.03, 0.12, 0.87]} />
        <meshStandardMaterial color="#5A606A" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

// ---------------------------------------------------------------------------------------
// Set B — dual-energy bench
// ---------------------------------------------------------------------------------------
const Cone: React.FC<{ x: number; yTop: number; yBot: number; rTop: number; rBot: number; color: string; opacity: number }> = ({ x, yTop, yBot, rTop, rBot, color, opacity }) => (
  <mesh position={[x, (yTop + yBot) / 2, 0]}>
    <cylinderGeometry args={[rTop, rBot, yTop - yBot, 32, 1, true]} />
    <meshBasicMaterial color={new Color(color).multiplyScalar(1.6)} transparent opacity={opacity} side={DoubleSide} depthWrite={false} toneMapped={false} blending={AdditiveBlending} />
  </mesh>
);

export const SLAB_Y = 1.4;
export const DualBench: React.FC<{ beams: number; through: number; slabGlow: number }> = ({ beams, through, slabGlow }) => (
  <group position={[X_DUAL, 0, 0]}>
    {/* emitter */}
    <mesh position={[0, 3.35, 0]} castShadow>
      <boxGeometry args={[1.3, 0.32, 0.55]} />
      <meshStandardMaterial color="#3A3E45" metalness={0.7} roughness={0.3} />
    </mesh>
    {[-0.4, 0.4].map((x, i) => (
      <mesh key={x} position={[x, 3.17, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.06, 24]} />
        <meshBasicMaterial color={new Color(i ? XC.high : XC.low).multiplyScalar(beams > 0.5 ? 2 : 0.6)} toneMapped={false} />
      </mesh>
    ))}
    {/* glass shelf + test slab */}
    <mesh position={[0, SLAB_Y - 0.16, 0]}>
      <boxGeometry args={[1.8, 0.03, 0.9]} />
      <meshPhysicalMaterial color="#DDE6EE" transmission={0.9} roughness={0.05} thickness={0.05} transparent opacity={0.4} />
    </mesh>
    <RoundedBox args={[1.4, 0.26, 0.6]} radius={0.03} smoothness={4} position={[0, SLAB_Y, 0]}>
      <meshStandardMaterial color="#8B9099" metalness={0.8} roughness={0.35} emissive={XC.metal} emissiveIntensity={slabGlow * 1.6} />
    </RoundedBox>
    {/* beams: above slab full strength; below, LOW is mostly stopped, HIGH gets through */}
    {beams > 0.01 && (
      <>
        <Cone x={-0.4} yTop={3.14} yBot={SLAB_Y + 0.13} rTop={0.05} rBot={0.2} color={XC.low} opacity={0.32 * beams} />
        <Cone x={0.4} yTop={3.14} yBot={SLAB_Y + 0.13} rTop={0.05} rBot={0.2} color={XC.high} opacity={0.32 * beams} />
        <Cone x={-0.4} yTop={SLAB_Y - 0.13} yBot={0.06} rTop={0.21} rBot={0.33} color={XC.low} opacity={beams * (0.3 - 0.24 * through)} />
        <Cone x={0.4} yTop={SLAB_Y - 0.13} yBot={0.06} rTop={0.21} rBot={0.33} color={XC.high} opacity={beams * (0.3 - 0.08 * through)} />
      </>
    )}
    {/* detector strip */}
    <mesh position={[0, 0.03, 0]}>
      <boxGeometry args={[1.8, 0.06, 0.8]} />
      <meshStandardMaterial color="#2A2D33" metalness={0.5} roughness={0.4} />
    </mesh>
    {[-0.4, 0.4].map((x, i) => (
      <mesh key={x} position={[x, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 40]} />
        <meshBasicMaterial color={new Color(i ? XC.high : XC.low).multiplyScalar(1.4)} transparent opacity={beams * (i ? 0.85 - 0.2 * through : 0.85 - 0.7 * through)} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

export const Plinth: React.FC<{ position: Vec3; r?: number; h?: number }> = ({ position, r = 0.42, h = 0.9 }) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r * 1.05, h, 48]} />
      <meshStandardMaterial color="#25282E" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, h + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r - 0.03, r, 48]} />
      <meshStandardMaterial color="#E8732C" emissive="#E8732C" emissiveIntensity={1.5} toneMapped={false} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------------------------------
// Set C — exploded laptop
// ---------------------------------------------------------------------------------------
export const LAP_BASE_Y = 0.7; // laptop bottom (on posts above the plinth top at 0.3)
export const LAP = { w: 1.5, d: 1.0 };

export const LaptopExploded: React.FC<{
  frame: number;
  explode: number;
  hl: { battery: number; board: number; body: number };
  dark: number;
}> = ({ frame, explode, hl, dark }) => {
  const e = smooth(explode);
  const pipe = useMemo(
    () => new CatmullRomCurve3([new Vector3(-0.1, 0.03, -0.05), new Vector3(-0.3, 0.035, -0.15), new Vector3(-0.48, 0.035, -0.22)]),
    [],
  );
  const glow = (k: number) => ({ emissive: "#E8732C", emissiveIntensity: 1.4 * k });
  const deckTex = useCanvasTexture(600, 400, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const kw = 36, kh = 32, gap = 6, x0 = 40, y0 = 24;
    ctx.fillStyle = "#16181C";
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 13; c++) ctx.fillRect(x0 + c * (kw + gap), y0 + r * (kh + gap), kw, kh);
    ctx.fillStyle = "#16181C";
    ctx.fillRect(x0 + 3 * (kw + gap), y0 + 5 * (kh + gap), 6 * (kw + gap) - gap, kh);
    ctx.strokeStyle = "#8B9099";
    ctx.lineWidth = 3;
    ctx.strokeRect(w / 2 - 95, 268, 190, 110);
  });
  return (
    <group position={[X_LAP, LAP_BASE_Y, 0]}>
      {/* bottom plate */}
      <RoundedBox args={[LAP.w, 0.03, LAP.d]} radius={0.012} smoothness={3} position={[0, 0.015, 0]}>
        <meshStandardMaterial {...ALU} {...glow(hl.body)} />
      </RoundedBox>
      {/* battery: 6 pouch cells */}
      {[-0.46, 0, 0.46].map((x) =>
        [-0.21, 0.21].map((z) => (
          <RoundedBox key={`${x}${z}`} args={[0.42, 0.05, 0.38]} radius={0.015} smoothness={3} position={[x, 0.06, z]}>
            <meshStandardMaterial color="#33404F" metalness={0.5} roughness={0.35} {...glow(hl.battery)} />
          </RoundedBox>
        )),
      )}
      {/* motherboard */}
      <group position={[0, 0.11 + e * 0.6, 0]}>
        <mesh>
          <boxGeometry args={[1.3, 0.02, 0.85]} />
          <meshStandardMaterial color="#1F4A3A" roughness={0.55} emissive="#2EAA6A" emissiveIntensity={0.25 * hl.board} />
        </mesh>
        <mesh position={[-0.1, 0.02, -0.05]}>
          <boxGeometry args={[0.18, 0.02, 0.18]} />
          <meshStandardMaterial color="#111316" roughness={0.4} />
        </mesh>
        {[
          [0.25, -0.2, 0.2, 0.08],
          [0.25, 0.05, 0.2, 0.08],
          [0.45, 0.25, 0.12, 0.12],
          [-0.35, 0.25, 0.25, 0.1],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0.016, z]}>
            <boxGeometry args={[w, 0.012, d]} />
            <meshStandardMaterial color="#15171A" roughness={0.5} />
          </mesh>
        ))}
        <mesh>
          <tubeGeometry args={[pipe, 24, 0.022, 10, false]} />
          <meshStandardMaterial color="#C8794A" metalness={1} roughness={0.25} {...glow(hl.board)} />
        </mesh>
        <group position={[-0.5, 0.035, -0.24]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 0.03, 32, 1, true]} />
            <meshStandardMaterial color="#2B2F36" metalness={0.5} roughness={0.4} side={DoubleSide} />
          </mesh>
          <group rotation={[0, frame * 0.35, 0]}>
            {Array.from({ length: 9 }, (_, i) => (
              <mesh key={i} rotation={[0.35, (i / 9) * Math.PI * 2, 0]} position={[Math.cos((i / 9) * Math.PI * 2) * 0.06, 0, -Math.sin((i / 9) * Math.PI * 2) * 0.06]}>
                <boxGeometry args={[0.1, 0.004, 0.035]} />
                <meshStandardMaterial color="#C8794A" metalness={0.8} roughness={0.3} {...glow(hl.board)} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
      {/* top body: keyboard deck + lid (opens as the laptop comes apart, shuts when it collapses) */}
      <group position={[0, 0.15 + e * 1.2, 0]}>
        <RoundedBox args={[LAP.w, 0.035, LAP.d]} radius={0.015} smoothness={3} position={[0, 0.018, 0]}>
          <meshStandardMaterial {...ALU} {...glow(hl.body * 0.6)} />
        </RoundedBox>
        <mesh position={[0, 0.037, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[LAP.w - 0.08, LAP.d - 0.08]} />
          <meshStandardMaterial map={deckTex} metalness={0.4} roughness={0.5} transparent />
        </mesh>
        <group position={[0, 0.036, -LAP.d / 2]} rotation={[-1.85 * e, 0, 0]}>
          <RoundedBox args={[LAP.w, 0.025, LAP.d]} radius={0.012} smoothness={3} position={[0, 0.013, LAP.d / 2]}>
            <meshStandardMaterial {...ALU} color="#C8CCD3" {...glow(hl.body * 0.6)} />
          </RoundedBox>
          <mesh position={[0, -0.001, LAP.d / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[LAP.w - 0.1, LAP.d - 0.1]} />
            <meshStandardMaterial color="#0E1B2E" emissive="#1B3B66" emissiveIntensity={0.6 * e} roughness={0.15} metalness={0.2} />
          </mesh>
        </group>
      </group>
      {/* the X-ray's view of it: a wall */}
      {dark > 0.01 && (
        <mesh position={[0, 0.115, 0]}>
          <boxGeometry args={[LAP.w + 0.03, 0.24, LAP.d + 0.03]} />
          <meshBasicMaterial color={XC.dense} transparent opacity={0.94 * dark} />
        </mesh>
      )}
    </group>
  );
};

/** Laptop stand: plinth + four thin posts so there is a gap below the laptop (where the blade hides). */
export const LaptopStand: React.FC = () => (
  <group position={[X_LAP, 0, 0]}>
    <mesh position={[0, 0.15, 0]} receiveShadow>
      <boxGeometry args={[2.3, 0.3, 1.6]} />
      <meshStandardMaterial color="#202328" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.302, 0.79]}>
      <boxGeometry args={[2.3, 0.006, 0.02]} />
      <meshStandardMaterial color="#E8732C" emissive="#E8732C" emissiveIntensity={1.5} toneMapped={false} />
    </mesh>
    {[-0.68, 0.68].map((x) =>
      [-0.44, 0.44].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.5, z]}>
          <cylinderGeometry args={[0.018, 0.018, 0.4, 12]} />
          <meshStandardMaterial {...ALU} />
        </mesh>
      )),
    )}
  </group>
);

/** Vertical X-ray rays from above: rays over the laptop stop on it, the rest reach the plinth. */
export const RayCurtain: React.FC<{ t: number; stopY: number; floorY: number }> = ({ t, stopY, floorY }) => {
  if (t <= 0.01) return null;
  const top = 3.3;
  const rays: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const x = -1.05 + (2.1 * i) / 8;
      const z = -0.45 + 0.45 * j;
      const blocked = Math.abs(x) < LAP.w / 2 && Math.abs(z) < LAP.d / 2;
      const end = blocked ? stopY : floorY;
      const len = (top - end) * Math.min(1, t * 1.4 - (i % 3) * 0.08);
      if (len <= 0.02) continue;
      rays.push(
        <mesh key={`${i}-${j}`} position={[X_LAP + x, top - len / 2, z]}>
          <cylinderGeometry args={[0.01, 0.01, len, 6]} />
          <meshBasicMaterial color={new Color(XC.low).multiplyScalar(2.2)} toneMapped={false} transparent opacity={0.85} depthWrite={false} />
        </mesh>,
      );
    }
  return <group>{rays}</group>;
};

// ---------------------------------------------------------------------------------------
// Set D — CT gantry
// ---------------------------------------------------------------------------------------
export const CT_Y = 1.25;
export const CTGantry: React.FC<{ frame: number; spin: number }> = ({ frame, spin }) => {
  const a = frame * 0.22 * spin;
  return (
    <group position={[X_CT, CT_Y, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow>
        <torusGeometry args={[1.32, 0.24, 32, 96]} />
        <meshStandardMaterial color="#C9CDD4" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.07, 0.025, 16, 96]} />
        <meshStandardMaterial color="#6FC3E8" emissive="#6FC3E8" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <group rotation={[0, 0, a]}>
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[0.26, 0.14, 0.2]} />
          <meshStandardMaterial color="#E8732C" emissive="#E8732C" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, -1.02, 0]}>
          <boxGeometry args={[0.7, 0.08, 0.2]} />
          <meshStandardMaterial color="#3A3E45" metalness={0.6} roughness={0.3} />
        </mesh>
        {spin > 0.01 && (
          <mesh>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array([0, 0.96, 0, -0.34, -0.98, 0, 0.34, -0.98, 0]), 3]} />
            </bufferGeometry>
            <meshBasicMaterial color={new Color(XC.low).multiplyScalar(1.6)} transparent opacity={0.3 * spin} side={DoubleSide} depthWrite={false} toneMapped={false} blending={AdditiveBlending} />
          </mesh>
        )}
      </group>
    </group>
  );
};
