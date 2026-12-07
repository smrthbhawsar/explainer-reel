import { Edges, Line } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { arcPoints, CamPose, CineCam, poseTrack, rand, SkyDome, V3 } from "../../kit/cine/three";
import { C, H, W } from "../../kit/cine/tokens";
import { beat, cue, CUES } from "./cues";

/* ═════════════════════ Shared props ═════════════════════ */
const STEEL = "#9AA6B8";
const BUILDING = "#33415E";
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Office building with a glass cutaway lift shaft on the front face (z = +6). */
const Building: React.FC<{ litCar?: number }> = ({ litCar = 1 }) => {
  const windows = useMemo(() => {
    const w: { p: V3; lit: boolean }[] = [];
    for (let floor = 0; floor < 10; floor++) {
      for (let col = 0; col < 5; col++) {
        const x = -5.4 + col * 2.7;
        if (x > -4.6 && x < -1.4) continue; // shaft slot
        w.push({ p: [x, 2 + floor * 3.8, 6.02], lit: rand(floor * 13 + col) > 0.45 });
      }
      for (let col = 0; col < 4; col++) w.push({ p: [7.02, 2 + floor * 3.8, -4.5 + col * 3], lit: rand(floor * 7 + col + 99) > 0.5 });
    }
    return w;
  }, []);
  return (
    <group>
      <mesh position={[0, 19.5, 0]}>
        <boxGeometry args={[14, 39, 12]} />
        <meshStandardMaterial color={BUILDING} roughness={0.9} flatShading />
      </mesh>
      {/* roof cap */}
      <mesh position={[0, 39.3, 0]}>
        <boxGeometry args={[14.4, 0.6, 12.4]} />
        <meshStandardMaterial color="#26324A" />
      </mesh>
      {windows.map((w, i) => (
        <mesh key={i} position={w.p} rotation={[0, w.p[0] > 6.9 ? Math.PI / 2 : 0, 0]}>
          <planeGeometry args={[1.6, 2.2]} />
          <meshStandardMaterial
            color={w.lit ? "#F7D58A" : "#1B2740"}
            emissive={w.lit ? "#F5C542" : "#000000"}
            emissiveIntensity={w.lit ? 0.9 : 0}
          />
        </mesh>
      ))}
      {/* shaft slot: dark recess + glass + lift car */}
      <mesh position={[-3, 19.5, 5.2]}>
        <boxGeometry args={[3.2, 39, 1.6]} />
        <meshStandardMaterial color="#0F1626" />
      </mesh>
      <mesh position={[-3, 10.2, 5.4]}>
        <boxGeometry args={[2.4, 3, 1.4]} />
        <meshStandardMaterial color={STEEL} metalness={0.6} roughness={0.35} emissive="#F5C542" emissiveIntensity={0.25 * litCar} />
      </mesh>
      <mesh position={[-3, 19.5, 6.05]}>
        <planeGeometry args={[3.2, 39]} />
        <meshStandardMaterial color="#9FD8FF" transparent opacity={0.12} />
      </mesh>
    </group>
  );
};

/** Lattice cell tower with three panel antennas and a blinking red light. */
const Tower: React.FC<{ at: V3; h?: number }> = ({ at, h = 30 }) => {
  const f = useCurrentFrame();
  const legs = useMemo(() => {
    const L: { from: V3; to: V3 }[] = [];
    const base = 2.2;
    const top = 0.6;
    const corners: [number, number][] = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ];
    corners.forEach(([sx, sz]) => L.push({ from: [sx * base, 0, sz * base], to: [sx * top, h, sz * top] }));
    for (let k = 0; k < 8; k++) {
      const y0 = (k / 8) * h;
      const y1 = ((k + 1) / 8) * h;
      const w0 = base + (top - base) * (y0 / h);
      const w1 = base + (top - base) * (y1 / h);
      for (let c = 0; c < 4; c++) {
        const [ax, az] = corners[c];
        const [bx, bz] = corners[(c + 1) % 4];
        L.push({ from: [ax * w0, y0, az * w0], to: [bx * w1, y1, bz * w1] });
      }
    }
    return L;
  }, [h]);
  const blink = Math.floor(f / 18) % 2 === 0 ? 1 : 0.15;
  return (
    <group position={at}>
      {legs.map((l, i) => (
        <Line key={i} points={[l.from, l.to]} color="#C9D3E3" lineWidth={i < 4 ? 3.2 : 1.6} />
      ))}
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2;
        return (
          <mesh key={k} position={[Math.cos(a) * 0.9, h - 1.2, Math.sin(a) * 0.9]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.35, 2.4, 0.9]} />
            <meshStandardMaterial color="#E9EEF5" />
          </mesh>
        );
      })}
      <mesh position={[0, h + 0.6, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshBasicMaterial color="#FF4D4D" transparent opacity={blink} />
      </mesh>
    </group>
  );
};

/* ═════════════════════ Shot 2: dusk exterior ═════════════════════ */
export const TOWER_AT: V3 = [27, 0, -12];
const TOWER_TOP: V3 = [TOWER_AT[0], 28.8, TOWER_AT[2]];

const b2 = beat("b2");
const b3 = beat("b3");
export const exteriorPose = poseTrack([
  { f: b2 - 6, pose: { pos: [-3, 11, 13], target: [-3, 10.6, 5], fov: 50 } },
  { f: b2 + 70, pose: { pos: [-6, 15, 38], target: [4, 14, 0], fov: 52 } },
  { f: cue("tower") - 10, pose: { pos: [-9, 19, 64], target: [10, 17, -5], fov: 55 } },
  { f: b3 + 6, pose: { pos: [-12, 20, 70], target: [9, 17, -5], fov: 55 } },
]);

/** Expanding horizontal radio rings from the tower top that die at the building. */
const TowerRings: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const period = 26;
  const maxR = 40;
  const distToBuilding = 30; // tower→building facade distance (approx.)
  const rings: React.ReactNode[] = [];
  for (let k = 0; k < 4; k++) {
    const age = (((f - from) % (period * 4)) + period * 4 + k * period) % (period * 4);
    const r = 1 + (age / (period * 4)) * maxR;
    const fadeOut = interpolate(r, [distToBuilding - 6, distToBuilding], [1, 0], clampOpt);
    const o = Math.min(1, age / 8) * fadeOut * 0.85;
    if (o <= 0.01) continue;
    rings.push(<Line key={k} points={arcPoints(TOWER_TOP, r, 0, Math.PI * 2, "xz", 72)} color={C.cyan} lineWidth={3} transparent opacity={o} />);
  }
  return <>{rings}</>;
};

export const ExteriorScene: React.FC = () => {
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 50, near: 0.1, far: 600 }}>
      <CineCam poseAt={exteriorPose} />
      <SkyDome top="#0B1730" horizon="#C8775A" bottom="#1A2238" />
      <fog attach="fog" args={["#24304A", 70, 260]} />
      <hemisphereLight args={["#9DB6E8", "#1C2335", 0.9]} />
      <directionalLight position={[-30, 40, 30]} intensity={1.1} color="#FFD7B0" />
      <ambientLight intensity={0.25} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#2A3550" roughness={1} />
      </mesh>
      {/* street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 14]}>
        <planeGeometry args={[400, 8]} />
        <meshStandardMaterial color="#1E2638" />
      </mesh>
      {[-40, -25, -10, 5, 20, 35, 50].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.04, 14]}>
          <planeGeometry args={[5, 0.3]} />
          <meshBasicMaterial color="#C9A64A" />
        </mesh>
      ))}
      <Building />
      {/* a couple of background blocks for depth */}
      {[
        [-26, 12, -30, 10, 24],
        [44, 9, -40, 12, 18],
        [-40, 7, 10, 8, 14],
      ].map(([x, y, z, w, h], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, h, 10]} />
          <meshStandardMaterial color="#2B3754" flatShading />
        </mesh>
      ))}
      <Tower at={TOWER_AT} />
      <TowerRings from={b2} />
    </ThreeCanvas>
  );
};

export const exteriorAnchor = (f: number, which: "tower" | "shaft") =>
  which === "tower" ? { pose: exteriorPose(f), p: [TOWER_TOP[0], TOWER_TOP[1] + 2.5, TOWER_TOP[2]] as V3 } : { pose: exteriorPose(f), p: [-3, 12, 6] as V3 };

/* ═════════════════════ Shots 3 + 7: lift shaft close-up ═════════════════════ */
const CAR: V3 = [0, 8, 0];
const CAR_W = 3.0;
const CAR_H = 3.6;

const b5 = beat("b5");
const b8 = beat("b8");
const b12 = CUES.frames; // shot 7 now runs b8 → the end (the CTA and sign-off were cut)
export const shaftPose = (f: number): CamPose => {
  // shot 3 (b3..b5) and shot 7 (b8..b12) share the set with different slow moves
  if (f < b5 + 20) {
    return poseTrack([
      { f: b3 - 6, pose: { pos: [5, 13, 22], target: [0, 8.5, 0], fov: 45 } },
      { f: b5 + 20, pose: { pos: [2, 9.5, 14], target: [0, 8.2, 0], fov: 45 } },
    ])(f);
  }
  return poseTrack([
    { f: b8 - 6, pose: { pos: [-6, 14, 24], target: [0, 8.5, 0], fov: 45 } },
    { f: b12 + 10, pose: { pos: [-2.5, 10.5, 17], target: [0, 8.3, 0], fov: 45 } },
  ])(f);
};
export const CAR_TOP: V3 = [CAR[0], CAR[1] + CAR_H / 2 + 0.6, CAR[2]];

/** Plane wavefronts streaming in from the right. Before `openAt` they bounce off the car wall (red);
 *  after the doors open they pass into the car (green). */
const ShaftWaves: React.FC<{ from: number; openAt: number; bounceFlashAt: number }> = ({ from, openAt, bounceFlashAt }) => {
  const f = useCurrentFrame();
  const wall = CAR[0] + CAR_W / 2;
  const x0 = 7.5; // enters from just off-frame right
  const z = 2.4; // in front of the shaft side walls
  const speed = 0.14;
  const period = 9;
  const n = 7;
  const travelIn = (x0 - wall) / speed;
  const nodes: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const age = (((f - from) % (period * n)) + period * n + k * period) % (period * n);
    if (f - from < age) continue; // not emitted yet at the start of the shot
    const open = f >= openAt;
    const bend = (x: number, y0: number): V3[] => [
      [x + 0.25, y0 - 4.2, z],
      [x, y0 - 2, z],
      [x - 0.1, y0, z],
      [x, y0 + 2, z],
      [x + 0.25, y0 + 4.2, z],
    ];
    if (age < travelIn || open) {
      const x = x0 - age * speed;
      const o = Math.min(1, age / 5) * (open ? interpolate(x, [-1.2, -0.2], [0, 1], clampOpt) : 1) * 0.95;
      if (o > 0.01) nodes.push(<Line key={`i${k}`} points={bend(x, CAR[1])} color={open ? C.green : C.cyan} lineWidth={6} transparent opacity={o} />);
    } else {
      const back = (age - travelIn) * speed;
      const o = interpolate(back, [0, 3], [0.95, 0], clampOpt);
      if (o > 0.01) nodes.push(<Line key={`r${k}`} points={bend(wall + back, CAR[1])} color={C.red} lineWidth={5} transparent opacity={o} />);
    }
  }
  const flash = interpolate(f, [bounceFlashAt - 2, bounceFlashAt + 3, bounceFlashAt + 16], [0, 1, 0], clampOpt);
  return (
    <>
      {nodes}
      <mesh position={[wall + 0.05, CAR[1], 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, CAR_H]} />
        <meshBasicMaterial color={C.cyan} transparent opacity={flash * 0.6} />
      </mesh>
    </>
  );
};

/** Small amber pulses from the phone inside the car (re-establishment attempts). */
const PhonePulses: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  const nodes: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const age = (f - at - k * 9 + 270) % 27;
    const r = 0.3 + age * 0.09;
    const o = interpolate(age, [0, 27], [0.9, 0], clampOpt);
    nodes.push(<Line key={k} points={arcPoints([CAR[0], CAR[1] + 0.2, 1.0], r, 0, Math.PI * 2, "xy", 40)} color={C.amber} lineWidth={3} transparent opacity={o} />);
  }
  return <>{nodes}</>;
};

/** Frame-0 hook camera: close on the steel car with waves bouncing; after the story starts it holds the
 *  frame-0 pose, so the final loop shot matches frame 0. */
const HOOK_P0: CamPose = { pos: [4.5, 10.5, 17], target: [0.5, 8.4, 0], fov: 45 };
export const hookShaftPose = (f: number): CamPose =>
  f > beat("b1") + 30
    ? HOOK_P0
    : poseTrack([
        { f: 0, pose: HOOK_P0 },
        { f: beat("b1") + 10, pose: { pos: [2.5, 9.4, 13.5], target: [0.3, 8.3, 0], fov: 45 } },
      ])(f);

export const ShaftScene: React.FC<{ part: 1 | 2; hook?: boolean }> = ({ part, hook = false }) => {
  const f = useCurrentFrame();
  const openAt = part === 2 && !hook ? cue("doorsopen") : 1e9;
  const doorOpen = interpolate(f, [openAt, openAt + 16], [0, 1], clampOpt);
  const carGlow = part === 2 ? interpolate(f, [cue("saved"), cue("saved") + 10], [0, 1], clampOpt) : 0;
  const floors = useMemo(() => [0, 1, 2, 3, 4, 5], []);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 45, near: 0.1, far: 300 }}>
      <CineCam poseAt={hook ? hookShaftPose : shaftPose} />
      <color attach="background" args={[C.baseDeep]} />
      <fog attach="fog" args={[C.baseDeep, 18, 60]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 16, 18]} intensity={1.4} color="#DCE6FF" />
      <pointLight position={[0, 9, 5]} intensity={25} color="#FFD48A" distance={14} />
      {/* shaft back wall + side walls */}
      <mesh position={[0, 8, -2.2]}>
        <boxGeometry args={[6, 40, 0.4]} />
        <meshStandardMaterial color="#14203A" />
        <Edges color={C.cyan} transparent opacity={0.25} />
      </mesh>
      {[-3, 3].map((x) => (
        <mesh key={x} position={[x, 8, 0]}>
          <boxGeometry args={[0.3, 40, 4.4]} />
          <meshStandardMaterial color="#1A2742" />
          <Edges color={C.cyan} transparent opacity={0.35} />
        </mesh>
      ))}
      {/* guide rails */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 8, -1.6]}>
          <boxGeometry args={[0.15, 40, 0.15]} />
          <meshStandardMaterial color="#5C6B85" metalness={0.6} />
        </mesh>
      ))}
      {/* floor slabs with edge lines */}
      {floors.map((k) => (
        <group key={k} position={[0, -1 + k * 4.6, 0]}>
          <mesh position={[-6, 0, 0]}>
            <boxGeometry args={[6, 0.5, 6]} />
            <meshStandardMaterial color="#22304F" />
            <Edges color={C.cyan} transparent opacity={0.4} />
          </mesh>
          <mesh position={[6, 0, 0]}>
            <boxGeometry args={[6, 0.5, 6]} />
            <meshStandardMaterial color="#22304F" />
            <Edges color={C.cyan} transparent opacity={0.4} />
          </mesh>
        </group>
      ))}
      {/* cables */}
      {[-0.4, 0, 0.4].map((x) => (
        <mesh key={x} position={[x, CAR[1] + 12, -0.2]}>
          <cylinderGeometry args={[0.04, 0.04, 20, 6]} />
          <meshStandardMaterial color="#3A4560" />
        </mesh>
      ))}
      {/* lift car: steel box, warm interior, two sliding doors on the front */}
      <group position={CAR}>
        <mesh>
          <boxGeometry args={[CAR_W, CAR_H, 2.6]} />
          <meshStandardMaterial color={STEEL} metalness={0.15} roughness={0.45} />
          <Edges color="#FFFFFF" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0, 1.31]}>
          <planeGeometry args={[CAR_W - 0.5, CAR_H - 0.5]} />
          <meshStandardMaterial color="#FFE2A0" emissive="#F5C542" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 0, 1.32]}>
          <planeGeometry args={[CAR_W - 0.5, CAR_H - 0.5]} />
          <meshBasicMaterial color={C.green} transparent opacity={carGlow * 0.28} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * ((CAR_W - 0.5) / 4 + doorOpen * 0.62), 0, 1.36]}>
            <boxGeometry args={[(CAR_W - 0.5) / 2, CAR_H - 0.5, 0.08]} />
            <meshStandardMaterial color="#C3CCDA" metalness={0.15} roughness={0.35} />
            <Edges color="#5C6B85" />
          </mesh>
        ))}
      </group>
      <ShaftWaves from={hook ? -80 : part === 1 ? beat("b3") : beat("b8")} openAt={openAt} bounceFlashAt={hook ? cue("kaata") : part === 1 ? cue("bounce") : -100} />
      {part === 2 && !hook ? <PhonePulses at={cue("reconnect") - 4} until={cue("doorsopen") + 8} /> : null}
    </ThreeCanvas>
  );
};
