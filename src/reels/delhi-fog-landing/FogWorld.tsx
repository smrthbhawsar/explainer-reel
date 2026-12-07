import { Edges } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { CamPose, CineCam, poseTrack, V3 } from "../../kit/cine/three";
import { H, W } from "../../kit/cine/tokens";
import { beat, cue } from "./cues";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FOG_COL = "#B7C2CF";
const GLIDE_DEG = 7; // drawn steeper than the real 3° so the slope reads on screen (label still says 3°)
const TD_Z = -20; // touchdown point (runway threshold at z = 0, runway runs towards -z)
const glideY = (z: number) => Math.max(0, (z - TD_Z) * Math.tan((GLIDE_DEG * Math.PI) / 180));

/* ═════════════════ plane motion (one timeline shared by all approach shots) ═════════════════ */
export const planeAt = (f: number): { pos: V3; pitch: number } => {
  const zKeys: [number, number][] = [
    [beat("b2") - 10, 430],
    [beat("b4"), 70],
    [cue("flare") + 18, TD_Z],
    [cue("rollout") + 40, -120],
    [beat("b5") + 40, -170],
  ];
  const z = interpolate(
    f,
    zKeys.map((k) => k[0]),
    zKeys.map((k) => k[1]),
    clampOpt,
  );
  // flare: blend the glide path into a gentle curve over the last ~40 units
  const yGlide = glideY(z);
  const flareT = interpolate(z, [TD_Z, 40], [1, 0], clampOpt);
  const y = z > TD_Z ? yGlide * (1 - flareT * 0.55) + 0.0 : 0;
  const pitchApproach = 2;
  const pitch = z > TD_Z ? pitchApproach + flareT * 5 : interpolate(f, [cue("flare") + 18, cue("rollout") + 10], [7, 0], clampOpt);
  return { pos: [0, y + 2.1, z], pitch };
};

/* ═════════════════ low-poly airliner ═════════════════ */
const Airliner: React.FC<{ at: V3; pitch: number; scale?: number; lights?: boolean; halo?: number }> = ({ at, pitch, scale = 1, lights = true, halo = 0 }) => {
  const white = "#EEF2F7";
  const navy = "#1E3A66";
  return (
    <group position={at} rotation={[(pitch * Math.PI) / 180, 0, 0]} scale={scale}>
      {/* fuselage along -z (nose forward) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.25, 1.25, 15, 16]} />
        <meshStandardMaterial color={white} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, -7.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 2.4, 1.2]}>
        <sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={white} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.25, 9.6]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[1.25, 4.2, 16]} />
        <meshStandardMaterial color={white} roughness={0.5} />
      </mesh>
      {/* cockpit windows */}
      <mesh position={[0, 0.55, -8.6]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[1.4, 0.35, 0.6]} />
        <meshStandardMaterial color="#1B2740" />
      </mesh>
      {/* wings */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 5.2, -0.5, 0.8]} rotation={[0, s * -0.42, 0]}>
            <boxGeometry args={[9, 0.25, 2.6]} />
            <meshStandardMaterial color="#DCE3EC" />
            <Edges color="#8EA0B8" />
          </mesh>
          <mesh position={[s * 3.6, -1.25, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.6, 0.55, 2.8, 12]} />
            <meshStandardMaterial color="#A9B5C6" />
          </mesh>
          <mesh position={[s * 2.4, 0.2, 10.4]} rotation={[0, s * -0.5, 0]}>
            <boxGeometry args={[3.6, 0.15, 1.3]} />
            <meshStandardMaterial color="#DCE3EC" />
          </mesh>
        </group>
      ))}
      {/* tail fin, navy with an amber stripe */}
      <mesh position={[0, 2.4, 10.2]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[0.22, 3.6, 2.4]} />
        <meshStandardMaterial color={navy} />
      </mesh>
      <mesh position={[0.13, 2.4, 10.2]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[0.02, 0.5, 2.0]} />
        <meshBasicMaterial color="#F5C542" />
      </mesh>
      {/* landing lights + light shafts in the fog */}
      {lights
        ? [-1, 1].map((s) => (
            <group key={`l${s}`}>
              <mesh position={[s * 1.6, -0.7, -1.4]}>
                <sphereGeometry args={[0.3, 10, 10]} />
                <meshBasicMaterial color="#FFF4D6" fog={false} />
              </mesh>
              {halo > 0 ? (
                <mesh position={[s * 1.6, -0.7, -1.6]}>
                  <sphereGeometry args={[2.4, 16, 16]} />
                  <meshBasicMaterial color="#FFF1C8" transparent opacity={0.3 * halo} depthWrite={false} fog={false} />
                </mesh>
              ) : null}
              <mesh position={[s * 1.6, -2.2, -16]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
                <coneGeometry args={[3.2, 28, 16, 1, true]} />
                <meshBasicMaterial color="#FFF4D6" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))
        : null}
    </group>
  );
};

/* ═════════════════ runway + lights ═════════════════ */
const Runway: React.FC<{ lightsOn: number }> = ({ lightsOn }) => {
  const dashes = useMemo(() => Array.from({ length: 28 }, (_, i) => -14 - i * 22), []);
  const edges = useMemo(() => Array.from({ length: 42 }, (_, i) => -i * 15), []);
  const approach = useMemo(() => Array.from({ length: 10 }, (_, i) => 14 + i * 15), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -300]}>
        <planeGeometry args={[14, 600]} />
        <meshStandardMaterial color="#2B313B" roughness={1} />
      </mesh>
      {dashes.map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, z]}>
          <planeGeometry args={[0.35, 9]} />
          <meshBasicMaterial color="#E8EDF3" />
        </mesh>
      ))}
      {[-5, -3.5, -2, 2, 3.5, 5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.05, -6]}>
          <planeGeometry args={[0.8, 8]} />
          <meshBasicMaterial color="#E8EDF3" />
        </mesh>
      ))}
      {edges.map((z) =>
        [-7.4, 7.4].map((x) => (
          <mesh key={`${z}${x}`} position={[x, 0.25, z]}>
            <sphereGeometry args={[0.28, 8, 8]} />
            <meshBasicMaterial color="#FFE7A8" transparent opacity={0.25 + 0.75 * lightsOn} />
          </mesh>
        )),
      )}
      {approach.map((z) => (
        <group key={z} position={[0, 0.4, z]}>
          {[-3, -1.5, 0, 1.5, 3].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <sphereGeometry args={[0.3, 8, 8]} />
              <meshBasicMaterial color={Math.abs(x) === 3 ? "#FF6B6B" : "#FFFFFF"} transparent opacity={0.2 + 0.8 * lightsOn} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/* ═════════════════ ILS beams: localizer fan + glide-slope wedge, two-tone halves ═════════════════ */
const wedge = (apex: V3, a: V3, b: V3) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...apex, ...a, ...b], 3));
  g.computeVertexNormals();
  return g;
};
const BEAM_A = "#4FE3F0"; // "90 Hz" side
const BEAM_B = "#F5C542"; // "150 Hz" side
const Beams: React.FC<{ loc: number; gs: number; centre: number }> = ({ loc, gs, centre }) => {
  const geo = useMemo(() => {
    const apex: V3 = [0, 1.5, -600];
    const L = 1150;
    const half = 0.055; // radians (visual)
    const far = (s: number): V3 => [Math.sin(s * half) * L, 1.5, -600 + Math.cos(half) * L];
    const mid: V3 = [0, 1.5, -600 + L];
    const td: V3 = [0, 0, TD_Z];
    const R = 520;
    const ang = (d: number): V3 => [0, Math.sin((d * Math.PI) / 180) * R, TD_Z + Math.cos((d * Math.PI) / 180) * R];
    return {
      locL: wedge(apex, far(-1), mid),
      locR: wedge(apex, mid, far(1)),
      gsUp: wedge(td, ang(GLIDE_DEG), ang(GLIDE_DEG + 2.2)),
      gsDn: wedge(td, ang(GLIDE_DEG - 2.2), ang(GLIDE_DEG)),
    };
  }, []);
  const m = (col: string, o: number) => (
    <meshBasicMaterial color={col} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} fog={false} />
  );
  return (
    <group>
      {loc > 0 ? (
        <>
          <mesh geometry={geo.locL}>{m(BEAM_A, 0.22 * loc)}</mesh>
          <mesh geometry={geo.locR}>{m(BEAM_B, 0.22 * loc)}</mesh>
        </>
      ) : null}
      {gs > 0 ? (
        <>
          <mesh geometry={geo.gsUp}>{m(BEAM_A, 0.4 * gs)}</mesh>
          <mesh geometry={geo.gsDn}>{m(BEAM_B, 0.4 * gs)}</mesh>
        </>
      ) : null}
      {centre > 0 ? (
        <mesh position={[0, 1.7, -600 + 575]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.25, 0.25, 1150]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8 * centre} fog={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ═════════════════ Approach scene (shots 2, 3, 4) ═════════════════ */
const b2 = beat("b2");
const b3 = beat("b3");
const b4 = beat("b4");
const b5 = beat("b5");
const rel = (f: number, off: V3): V3 => {
  const p = planeAt(f).pos;
  return [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
};
export const approachPose = (f: number): CamPose => {
  if (f < b3 + 10) {
    // chase through the fog
    return { pos: rel(f, [4, 11, 42]), target: rel(f, [0, -1, -40]), fov: 50 };
  }
  if (f < b4 - 5) {
    // pull up into an "x-ray" view: top-down-ish for the localizer, then side-on for the glide slope
    const lrT = cue("slope") - 10;
    const p = planeAt(f).pos;
    return poseTrack([
      { f: b3 + 10, pose: { pos: rel(b3 + 10, [4, 11, 42]), target: rel(b3 + 10, [0, -1, -40]), fov: 50 } },
      { f: cue("lr") - 10, pose: { pos: [0, 230, p[2] + 160], target: [0, 0, p[2] - 160], fov: 50 } },
      { f: lrT, pose: { pos: [0, 220, p[2] + 150], target: [0, 0, p[2] - 170], fov: 50 } },
      { f: cue("slope") + 25, pose: { pos: [95, p[1] * 0.8 + 8, p[2] - 12], target: [0, p[1] * 0.8, p[2] - 12], fov: 50 } },
      { f: b4 - 5, pose: { pos: [85, p[1] * 0.8 + 6, p[2] - 10], target: [0, p[1] * 0.8, p[2] - 10], fov: 50 } },
    ])(f);
  }
  // touchdown: low chase from behind-right
  return poseTrack([
    { f: b4 - 5, pose: { pos: rel(b4 - 5, [6, 11, 46]), target: rel(b4 - 5, [0, 0, -30]), fov: 50 } },
    { f: cue("flare"), pose: { pos: rel(cue("flare"), [5, 9, 42]), target: rel(cue("flare"), [0, 0.5, -30]), fov: 50 } },
    { f: b5, pose: { pos: rel(b5, [6, 9, 44]), target: rel(b5, [0, 0.5, -40]), fov: 50 } },
  ])(f);
};

export const ApproachScene: React.FC = () => {
  const f = useCurrentFrame();
  const plane = planeAt(f);
  // fog: dense in the chase, opens into an "x-ray" view for the beams, medium for touchdown
  const far = interpolate(f, [b2, cue("runway"), b3 + 30, b4 - 20, b4 + 10], [65, 70, 900, 900, 160], clampOpt);
  const near = interpolate(f, [b2, b3 + 30, b4 + 10], [4, 60, 10], clampOpt);
  const beamsOn = interpolate(f, [cue("runway"), cue("runway") + 20], [0, 1], clampOpt);
  const sideView = interpolate(f, [cue("slope") - 10, cue("slope") + 10, b4 - 10, b4 + 10], [0, 1, 1, 0], clampOpt);
  const loc = beamsOn * (1 - 0.8 * sideView) * (f > b4 + 20 ? interpolate(f, [b4 + 20, b4 + 40], [1, 0.35], clampOpt) : 1);
  const gs = beamsOn * interpolate(f, [cue("slope") - 6, cue("slope") + 6], [0.35, 1], clampOpt) * (f > b4 + 20 ? 0.35 : 1);
  const centre = interpolate(f, [cue("centre"), cue("centre") + 8, b4, b4 + 20], [0, 1, 1, 0], clampOpt);
  const lightsOn = interpolate(f, [cue("runway"), cue("runway") + 30], [0, 1], clampOpt);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 50, near: 0.5, far: 3000 }}>
      <CineCam poseAt={approachPose} />
      <color attach="background" args={[FOG_COL]} />
      <fog attach="fog" args={[FOG_COL, near, far]} />
      <hemisphereLight args={["#E6EDF6", "#5E6B78", 1.2]} />
      <directionalLight position={[40, 80, 60]} intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]}>
        <planeGeometry args={[40000, 40000]} />
        <meshStandardMaterial color="#77857A" roughness={1} />
      </mesh>
      <Runway lightsOn={lightsOn} />
      <Beams loc={loc} gs={gs} centre={centre} />
      <Airliner at={plane.pos} pitch={plane.pitch} />
    </ThreeCanvas>
  );
};
export const planeTop = (f: number): V3 => rel(f, [0, 4.2, -2]);

/* ═════════════════ Holding scene (dilemma): planes circling above the fog ═════════════════ */
const HOLD_C: V3 = [0, 60, -120];
export const holdPose = (f: number): CamPose => {
  const t = (f - beat("b7")) / 30;
  const a = 0.6 + t * 0.05;
  return { pos: [Math.sin(a) * 150, 110, -120 + Math.cos(a) * 150], target: [0, 45, -130], fov: 50 };
};
export const HoldingScene: React.FC = () => {
  const f = useCurrentFrame();
  const n = 8;
  const fuel = interpolate(f, [cue("fuel"), cue("fuel") + 20], [0, 1], clampOpt);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 50, near: 0.5, far: 3000 }}>
      <CineCam poseAt={holdPose} />
      <color attach="background" args={["#C9D3DE"]} />
      <fog attach="fog" args={["#C9D3DE", 150, 700]} />
      <hemisphereLight args={["#F1F5FA", "#8090A0", 1.3]} />
      <directionalLight position={[60, 120, 40]} intensity={0.8} />
      {/* fog sheet hiding the airport */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 8, -150]}>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color="#E4E9F0" transparent opacity={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]}>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color="#77857A" />
      </mesh>
      {/* the holding racetrack */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[HOLD_C[0], HOLD_C[1] - 2, HOLD_C[2]]}>
        <ringGeometry args={[69, 71, 96]} />
        <meshBasicMaterial color="#4FE3F0" transparent opacity={0.6} side={THREE.DoubleSide} fog={false} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const a = (f / 30) * 0.22 + (i / n) * Math.PI * 2;
        const y = HOLD_C[1] + (i % 3) * 6;
        const pos: V3 = [HOLD_C[0] + Math.cos(a) * 70, y, HOLD_C[2] + Math.sin(a) * 70];
        return (
          <group key={i} position={pos} rotation={[0, -a + Math.PI, 0.35]}>
            <Airliner at={[0, 0, 0]} pitch={0} scale={0.9} lights={false} />
            {fuel > 0 && i % 3 === 0 ? (
              <mesh position={[0, 3.5, 0]}>
                <sphereGeometry args={[0.9, 10, 10]} />
                <meshBasicMaterial color="#F0506E" transparent opacity={fuel * (0.5 + 0.5 * Math.sin(f * 0.4))} fog={false} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </ThreeCanvas>
  );
};

/* ═════════════════ Hook (frame 0): low at the runway looking up the approach ═════════════════
   Landing lights glow through the fog first, then the plane emerges, touches down and rolls
   towards the camera. `freezeAt` pins the clock (used for the looping last shot). */
const hookPlane = (f: number): { pos: V3; pitch: number } => {
  const z = interpolate(f, [0, 62, 170, 330], [140, TD_Z, -80, -100], { ...clampOpt, easing: (t) => 1 - Math.pow(1 - t, 1.6) });
  const flareT = interpolate(z, [TD_Z, 40], [1, 0], clampOpt);
  const y = z > TD_Z ? glideY(z) * (1 - flareT * 0.55) : 0;
  const pitch = z > TD_Z ? 2 + flareT * 5 : interpolate(f, [62, 95], [7, 0], clampOpt);
  return { pos: [0, y + 2.1, z], pitch };
};
export const hookPose = (f: number): CamPose => {
  const drift = f * 0.01;
  return { pos: [3.5 + drift, 5, -132], target: [0, 7 - drift, 30], fov: 50 };
};
export const HookScene: React.FC<{ freezeAt?: number }> = ({ freezeAt }) => {
  const real = useCurrentFrame();
  const f = freezeAt ?? real;
  const plane = hookPlane(f);
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: 50, near: 1, far: 5000 }}>
      <CineCam poseAt={() => hookPose(f)} />
      <color attach="background" args={[FOG_COL]} />
      <fog attach="fog" args={[FOG_COL, 8, 150]} />
      <hemisphereLight args={["#E6EDF6", "#5E6B78", 1.2]} />
      <directionalLight position={[40, 80, 60]} intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]}>
        <planeGeometry args={[40000, 40000]} />
        <meshStandardMaterial color="#77857A" roughness={1} />
      </mesh>
      <Runway lightsOn={1} />
      <Airliner at={plane.pos} pitch={plane.pitch} halo={interpolate(plane.pos[2], [-40, 120], [0.25, 1], clampOpt)} />
    </ThreeCanvas>
  );
};
