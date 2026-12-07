import { Edges, Line } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { arcPoints, CineCam, poseTrack, V3 } from "../../kit/cine/three";
import { C, H, W } from "../../kit/cine/tokens";
import { beat, cue } from "./cues";

/*
 * 3D world in centimetres (night-blueprint look): a POS terminal on a counter, a contactless card
 * whose copper antenna coil is only visible in X-ray mode and only lights inside the reader's 4 cm field.
 */
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (f: number, a: number, b: number, v0: number, v1: number) =>
  interpolate(f, [a, b], [v0, v1], { ...clampOpt, easing: (t) => t * t * (3 - 2 * t) });

export const POS_TOP = 2.4; // top surface of the terminal
export const READER: V3 = [0, POS_TOP, 2.6]; // centre of the contactless reader pad
export const FIELD_CM = 4; // EMV operating distance
const CARD_W = 8.56;
const CARD_D = 5.4;
const CARD_T = 0.08;

/* ───────────── card ───────────── */
const roundedRect = (w: number, d: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

const coilLoop = (inset: number): V3[] => {
  const hw = CARD_W / 2 - inset;
  const hd = CARD_D / 2 - inset;
  const y = CARD_T + 0.02;
  return [
    [-hw, y, -hd],
    [hw, y, -hd],
    [hw, y, hd],
    [-hw, y, hd],
    [-hw, y, -hd],
  ];
};
const COIL_INSETS = [0.32, 0.52, 0.72, 0.92];

/** point at parameter t∈[0,1) along the outer coil loop */
const alongLoop = (t: number, inset: number): V3 => {
  const hw = CARD_W / 2 - inset;
  const hd = CARD_D / 2 - inset;
  const per = 2 * (2 * hw + 2 * hd);
  let d = (((t % 1) + 1) % 1) * per;
  const y = CARD_T + 0.05;
  if (d < 2 * hw) return [-hw + d, y, -hd];
  d -= 2 * hw;
  if (d < 2 * hd) return [hw, y, -hd + d];
  d -= 2 * hd;
  if (d < 2 * hw) return [hw - d, y, hd];
  d -= 2 * hw;
  return [-hw, y, hd - d];
};

export const Card: React.FC<{
  pos: V3;
  rot?: V3;
  xray: number; // 0 = solid card, 1 = see-through with coil
  lit: number; // 0..1 coil powered
  colour?: string;
  phase?: number;
}> = ({ pos, rot = [0, 0, 0], xray, lit, colour = "#2F5597", phase = 0 }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(CARD_W, CARD_D, 0.35), { depth: CARD_T, bevelEnabled: false });
    g.rotateX(Math.PI / 2); // lie flat in xz, thickness going -y → shift up
    g.translate(0, CARD_T, 0);
    return g;
  }, []);
  const loops = useMemo(() => COIL_INSETS.map(coilLoop), []);
  const coilCol = new THREE.Color("#9A6233").lerp(new THREE.Color("#FFC15A"), lit).getStyle();
  const solidO = 1 - 0.82 * xray;
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={colour}
          roughness={0.5}
          metalness={0.1}
          transparent
          opacity={solidO}
          depthWrite={xray < 0.5}
          emissive={colour}
          emissiveIntensity={0.15}
        />
        <Edges color={xray > 0.3 ? C.cyan : "#9FC2FF"} transparent opacity={0.35 + 0.45 * xray} />
      </mesh>
      {/* face details on the solid card: stripe + contactless mark */}
      {solidO > 0.3 ? (
        <>
          <mesh position={[0, CARD_T + 0.005, 1.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[CARD_W - 0.2, 0.5]} />
            <meshBasicMaterial color="#5B86D6" transparent opacity={0.6 * solidO} />
          </mesh>
          {[0.35, 0.6, 0.85].map((r) => (
            <Line key={r} points={arcPoints([2.6, CARD_T + 0.01, -1.0], r, -0.7, 0.7, "xz", 16)} color="#FFFFFF" lineWidth={2} transparent opacity={0.8 * solidO} />
          ))}
        </>
      ) : null}
      {/* chip */}
      <mesh position={[-2.5, CARD_T + 0.02, -0.4]}>
        <boxGeometry args={[1.25, 0.04, 0.95]} />
        <meshStandardMaterial color="#D9B25A" metalness={0.2} roughness={0.4} emissive="#F5C542" emissiveIntensity={0.1 + 1.3 * lit} />
      </mesh>
      {/* antenna coil (X-ray) */}
      {xray > 0.02
        ? loops.map((pts, i) => (
            <Line key={i} points={pts} color={coilCol} lineWidth={2.2 + 2.2 * lit} transparent opacity={xray} />
          ))
        : null}
      {/* lead from coil to chip */}
      {xray > 0.02 ? (
        <Line points={[[-3.36, CARD_T + 0.02, -0.4], [-3.12, CARD_T + 0.02, -0.4]]} color={coilCol} lineWidth={3} transparent opacity={xray} />
      ) : null}
      {/* current pulses running round the coil */}
      {lit > 0.05 && xray > 0.3
        ? [0, 1, 2, 3, 4, 5].map((k) => {
            const p = alongLoop(f * 0.012 + k / 6 + phase, 0.32);
            return (
              <mesh key={k} position={p}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshBasicMaterial color="#FFE29A" transparent opacity={lit} />
              </mesh>
            );
          })
        : null}
      {/* glow halo when powered */}
      {lit > 0.05 ? (
        <mesh position={[0, CARD_T + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CARD_W + 0.8, CARD_D + 0.8]} />
          <meshBasicMaterial color="#F5C542" transparent opacity={0.12 * lit * xray} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ───────────── POS terminal ───────────── */
type ScreenState = "idle" | "ok" | "bad";
const POS: React.FC<{ screen: ScreenState; flash?: number }> = ({ screen, flash = 0 }) => {
  const scr = screen === "ok" ? C.green : screen === "bad" ? C.red : "#1C7A99";
  const scrI = screen === "idle" ? 0.7 : 0.9 + flash * 0.6;
  return (
    <group>
      <mesh position={[0, POS_TOP / 2, 0]}>
        <boxGeometry args={[9, POS_TOP, 17]} />
        <meshStandardMaterial color="#1B2A48" roughness={0.8} />
        <Edges color={C.cyan} transparent opacity={0.55} />
      </mesh>
      {/* screen */}
      <mesh position={[0, POS_TOP + 0.01, -4.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 5.4]} />
        <meshStandardMaterial color={scr} emissive={scr} emissiveIntensity={scrI} />
      </mesh>
      {screen === "ok" ? (
        <Line points={[[-1.4, POS_TOP + 0.05, -4.4], [-0.3, POS_TOP + 0.05, -3.3], [1.8, POS_TOP + 0.05, -5.8]]} color="#FFFFFF" lineWidth={7} />
      ) : null}
      {screen === "bad" ? (
        <>
          <Line points={[[-1.2, POS_TOP + 0.05, -5.8], [1.2, POS_TOP + 0.05, -3.4]]} color="#FFFFFF" lineWidth={7} />
          <Line points={[[1.2, POS_TOP + 0.05, -5.8], [-1.2, POS_TOP + 0.05, -3.4]]} color="#FFFFFF" lineWidth={7} />
        </>
      ) : null}
      {/* reader pad + contactless symbol */}
      <Line points={arcPoints([READER[0], POS_TOP + 0.02, READER[2]], 2.6, 0, Math.PI * 2, "xz", 64)} color={C.cyan} lineWidth={2} transparent opacity={0.7} />
      {[0.7, 1.2, 1.7].map((r) => (
        <Line key={r} points={arcPoints([-0.9, POS_TOP + 0.03, READER[2]], r, -0.75, 0.75, "xz", 20)} color="#FFFFFF" lineWidth={3} transparent opacity={0.85} />
      ))}
      {/* keypad hint */}
      {[-2.4, 0, 2.4].map((x) =>
        [6.0, 7.4].map((z) => (
          <mesh key={`${x}${z}`} position={[x, POS_TOP + 0.08, z]}>
            <boxGeometry args={[1.8, 0.16, 1.0]} />
            <meshStandardMaterial color="#2A3B60" />
            <Edges color={C.cyan} transparent opacity={0.3} />
          </mesh>
        )),
      )}
    </group>
  );
};

/* ───────────── the 4 cm field: rising rings + a faint volume capped at 4 cm ───────────── */
const Field: React.FC<{ on: number; tint?: string; jitter?: number }> = ({ on, tint = C.cyan, jitter = 0 }) => {
  const f = useCurrentFrame();
  if (on <= 0.01) return null;
  const period = 34;
  const rings: React.ReactNode[] = [];
  for (let k = 0; k < 4; k++) {
    const age = ((f + (k * period) / 4) % period) / period;
    const y = POS_TOP + 0.1 + age * FIELD_CM;
    const r = 2.4 + age * 1.6 + (jitter ? Math.sin(f * 1.3 + k) * 0.25 * jitter : 0);
    const o = on * (1 - age) * 0.95;
    rings.push(<Line key={k} points={arcPoints([READER[0], y, READER[2]], r, 0, Math.PI * 2, "xz", 56)} color={tint} lineWidth={4} transparent opacity={o} />);
  }
  return (
    <group>
      {rings}
      <mesh position={[READER[0], POS_TOP + FIELD_CM / 2, READER[2]]}>
        <cylinderGeometry args={[4.0, 2.6, FIELD_CM, 40, 1, true]} />
        <meshBasicMaterial color={tint} transparent opacity={0.07 * on} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={arcPoints([READER[0], POS_TOP + FIELD_CM, READER[2]], 4.0, 0, Math.PI * 2, "xz", 64)} color={tint} lineWidth={2} transparent opacity={0.45 * on} dashed dashSize={0.5} gapSize={0.35} />
    </group>
  );
};

/** vertical ruler 0–4 cm beside the reader */
export const RULER_X = -5.6;
const Ruler: React.FC<{ show: number }> = ({ show }) => {
  if (show <= 0.01) return null;
  const x = RULER_X;
  const z = READER[2];
  const top = POS_TOP + FIELD_CM * show;
  return (
    <group>
      <Line points={[[x, POS_TOP, z], [x, top, z]]} color={C.amber} lineWidth={5} />
      {[0, 1, 2, 3, 4].map((k) =>
        k <= FIELD_CM * show ? (
          <Line key={k} points={[[x, POS_TOP + k, z], [x + (k === 4 || k === 0 ? 1.4 : 0.8), POS_TOP + k, z]]} color={C.amber} lineWidth={k === 4 ? 5 : 3} />
        ) : null,
      )}
    </group>
  );
};

const Counter: React.FC = () => (
  <group>
    <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#111D33" roughness={1} />
    </mesh>
    <gridHelper args={[120, 40, "#1E3358", "#182A4A"]} position={[0, 0, 0]} />
  </group>
);

const Lights: React.FC = () => (
  <>
    <color attach="background" args={[C.baseDeep]} />
    <fog attach="fog" args={[C.baseDeep, 40, 110]} />
    <ambientLight intensity={0.95} />
    <directionalLight position={[10, 24, 14]} intensity={1.3} color="#DCE6FF" />
    <pointLight position={[0, 9, 4]} intensity={30} color="#9FE8FF" distance={22} />
  </>
);

/* ═════════════════════ Shot 0: the hook tap (also the loop shot) ═════════════════════ */
/** `t0` = the frame at which the local clock is 0, so the final loop shot can replay the opening. */
const hookPose = poseTrack([
  { f: -20, pose: { pos: [15, 20, 28], target: [0, 2.6, -1.2], fov: 40 } },
  { f: 0, pose: { pos: [14.4, 19.2, 27], target: [0, 2.6, -1.2], fov: 40 } },
  { f: 110, pose: { pos: [11, 16, 22], target: [0, 2.6, -0.8], fov: 40 } },
]);
const TAP_AT = 13; // card reaches the reader
const OK_AT = 15; // 0.5 s → approved

export const HookScene: React.FC<{ t0?: number }> = ({ t0 = 0 }) => {
  const f = useCurrentFrame() - t0;
  const k = clamp01(interpolate(f, [-24, TAP_AT], [0, 1], { ...clampOpt, easing: (t) => 1 - Math.pow(1 - t, 3) }));
  const pos: V3 = [interpolate(k, [0, 1], [10, 0]), interpolate(k, [0, 1], [16, POS_TOP + 1.3]), interpolate(k, [0, 1], [-6, READER[2]])];
  const rot: V3 = [interpolate(k, [0, 1], [-0.9, 0]), interpolate(k, [0, 1], [0.8, 0.12]), interpolate(k, [0, 1], [0.5, 0])];
  const hover = f > OK_AT ? Math.sin((f - OK_AT) * 0.08) * 0.12 : 0;
  const ok = f >= OK_AT;
  const flash = ok ? Math.max(0, 1 - (f - OK_AT) / 10) : 0;
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 40, near: 0.1, far: 300 }}>
      <CineCam poseAt={(fr) => hookPose(fr - t0)} />
      <Lights />
      <Counter />
      <POS screen={ok ? "ok" : "idle"} flash={flash} />
      <Field on={1} />
      <Card pos={[pos[0], pos[1] + hover, pos[2]]} rot={rot} xray={0} lit={0} colour="#3D7BE6" />
    </ThreeCanvas>
  );
};

/* ═════════════════════ Shot 2: X-ray card in the field (beat b2) ═════════════════════ */
const b2 = beat("b2");
const b3 = beat("b3");
/** height of the card's underside above the reader, cm */
const xrayGap = (f: number) => {
  if (f < cue("field")) return 9 + Math.sin(f * 0.05) * 0.2;
  if (f < cue("chipon")) return smooth(f, cue("field") + 6, cue("chipon") - 4, 9, 1.4);
  if (f < cue("fourcm") + 14) return 1.4;
  return smooth(f, cue("fourcm") + 14, cue("fourcm") + 60, 1.4, 6.6);
};
export const xrayCardPos = (f: number): V3 => [0, POS_TOP + xrayGap(f), READER[2]];
const xrayLevel = (f: number) => smooth(f, cue("coil") - 6, cue("coil") + 12, 0, 1);
const fieldOn = (f: number) => smooth(f, cue("field") - 4, cue("field") + 10, 0, 1);
export const xrayLit = (f: number) => fieldOn(f) * clamp01((FIELD_CM + 0.1 - xrayGap(f)) / 0.5);

export const xrayPose = poseTrack([
  { f: b2 - 8, pose: { pos: [3, 26, 28], target: [0, 11.0, 2.6], fov: 40 } },
  { f: cue("coil") + 10, pose: { pos: [1.5, 25, 24], target: [0, 11.0, 2.4], fov: 40 } },
  { f: cue("field") + 4, pose: { pos: [3, 20, 19], target: [0, 9.5, 2.4], fov: 40 } },
  { f: cue("chipon"), pose: { pos: [10, 13, 19], target: [0, 3.4, 1.8], fov: 40 } },
  { f: cue("term1") + 20, pose: { pos: [8.5, 11.5, 17], target: [0, 3.6, 1.8], fov: 40 } },
  { f: cue("fourcm"), pose: { pos: [22, 6.2, 4.5], target: [-1.5, 5.0, 2.6], fov: 38 } },
  { f: b3 + 8, pose: { pos: [23, 7.2, 6.5], target: [-1.5, 5.4, 2.6], fov: 38 } },
]);
const cardTilt = (f: number) => (f < cue("field") ? 0.45 : smooth(f, cue("field"), cue("chipon") - 10, 0.45, 0));
const cardSpin = (f: number) => (f < cue("field") ? Math.sin(f * 0.03) * 0.25 : smooth(f, cue("field"), cue("chipon"), Math.sin(cue("field") * 0.03) * 0.25, 0));

export const XrayScene: React.FC = () => {
  const f = useCurrentFrame();
  const ruler = smooth(f, cue("fourcm") - 6, cue("fourcm") + 14, 0, 1);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 40, near: 0.1, far: 300 }}>
      <CineCam poseAt={xrayPose} />
      <Lights />
      <Counter />
      <POS screen={xrayLit(f) > 0.9 && f > cue("chipon") + 10 && f < cue("fourcm") + 20 ? "ok" : "idle"} />
      <Field on={fieldOn(f)} />
      <Ruler show={ruler} />
      <Card pos={xrayCardPos(f)} rot={[cardTilt(f), cardSpin(f), 0]} xray={xrayLevel(f)} lit={xrayLit(f)} />
    </ThreeCanvas>
  );
};
export const RULER_TOP: V3 = [RULER_X, POS_TOP + FIELD_CM, READER[2]];
export const COIL_CORNER: V3 = [CARD_W / 2 - 0.3, CARD_T, CARD_D / 2 - 0.3];

/* ═════════════════════ Shot 4: two cards in a wallet → collision (beat b4) ═════════════════════ */
const b4 = beat("b4");
const b5 = beat("b5");
const walletGap = (f: number) => smooth(f, cue("wallet") + 4, cue("bothwake") - 6, 10, 1.3);
export const walletPos = (f: number): V3 => [0, POS_TOP + walletGap(f), READER[2]];
export const collisionPose = poseTrack([
  { f: b4 - 8, pose: { pos: [13, 19, 21], target: [0, 9, 2], fov: 40 } },
  { f: cue("wallet"), pose: { pos: [11, 17, 19], target: [0, 9.5, 2], fov: 40 } },
  { f: cue("bothwake"), pose: { pos: [12, 13, 21], target: [0, 3.4, 1.0], fov: 40 } },
  { f: cue("oneCard") - 4, pose: { pos: [7, 17, 15], target: [0, 2.6, -2.0], fov: 40 } },
  { f: cue("collision") + 6, pose: { pos: [14, 16, 24], target: [0, 3, -0.5], fov: 40 } },
  { f: b5 + 8, pose: { pos: [15, 17, 25], target: [0, 3, -0.5], fov: 40 } },
]);

export const CollisionScene: React.FC = () => {
  const f = useCurrentFrame();
  const g = walletGap(f);
  const p = walletPos(f);
  const lit = clamp01((FIELD_CM + 0.1 - g) / 0.5);
  const bad = f >= cue("oneCard") - 2;
  const tilt = smooth(f, cue("wallet"), cue("bothwake"), 0.35, 0.05);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 40, near: 0.1, far: 300 }}>
      <CineCam poseAt={collisionPose} />
      <Lights />
      <Counter />
      <POS screen={bad ? "bad" : "idle"} flash={bad ? Math.max(0, 1 - (f - cue("oneCard")) / 12) : 0} />
      <Field on={1} tint={bad ? C.red : C.cyan} jitter={lit} />
      <group position={p} rotation={[0, tilt, 0]}>
        {/* wallet shell (see-through) */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[10.2, 1.0, 6.9]} />
          <meshStandardMaterial color="#7A5232" transparent opacity={0.22} depthWrite={false} />
          <Edges color="#D9A877" transparent opacity={0.8} />
        </mesh>
        <Card pos={[0, 0.12, 0]} xray={1} lit={lit} colour="#2F5597" />
        <Card pos={[0.25, 0.5, -0.15]} xray={1} lit={lit} colour="#7A3E9D" phase={0.5} />
      </group>
    </ThreeCanvas>
  );
};
export const POS_SCREEN: V3 = [0, POS_TOP, -4.6];
