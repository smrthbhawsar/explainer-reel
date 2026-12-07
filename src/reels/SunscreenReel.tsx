/**
 * How sunscreen filters block UV (chemical vs mineral) — 3D explainer, clinical look.
 *
 * World: one long skin cross-section (fat → dermis → epidermis) along +x, cut face at z = 0,
 * camera looking at the cut from +z. Four stations along the slab:
 *   x = 0   BARE     — UVB photons stop in the epidermis (sunburn flush), UVA reaches the
 *                      dermis and breaks collagen fibres; melanin darkens (tan)
 *   x = 6   CHEM     — translucent teal film with avobenzone-style molecules; a photon is
 *                      soaked up (molecule glows coral) and released as heat wisps
 *   x = 12  MINERAL  — zinc oxide particles; myth (all photons bounce) vs reality (most are
 *                      absorbed → heat, a few bounce) and visible light scattering (white cast)
 *   x = 18  FIX      — thin patchy layer lets photons through vs a full layer that blocks all;
 *                      two cream strips ("two finger lengths") and a 2-hour ring
 */
import { Caption } from "@remotion/captions";
import { RoundedBox } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Quaternion, Vector3 } from "three";
import words from "../../public/sunscreen-uv/captions.json";
import { cutCues, popCues, SfxCue, SoundEffects } from "../kit/SoundEffects";
import { StylishCaptions } from "../kit/StylishCaptions";
import { phraseFrame } from "../kit/timing";
import { seeded } from "../kit/three/canvasTexture";
import { Callouts, CalloutSpec } from "../kit/three/Callout";
import { CameraRig } from "../kit/three/CameraRig";
import { makeCameraTrack, Shot, Vec3 } from "../kit/three/cameraTrack";
import { LookEffects, LookEnvironment, LOOKS } from "../kit/three/looks";
import { StageTracker } from "../kit/three/StageTracker";

const W = words as Caption[];
const F = (p: string, n = 1) => phraseFrame(W, p, n);
export const DURATION = 2393;
const LOOK = LOOKS.clinical;
const CORAL = LOOK.accent.primary;
const TEAL = LOOK.accent.secondary;
const GOOD = LOOK.accent.good;
const UVA_COL = "#8B5CF6";
const HEAT = "#FFB38A";
const KEYWORDS = ["UV", "photons", "UVB", "UVA", "avobenzone", "zinc oxide", "absorbs", "white cast"];
const SPEC = { fov: LOOK.fov, width: 1080, height: 1920 };

const TISSUE = { epidermis: "#F2BFA4", dermis: "#D98B6E", fat: "#F3E2C6" };
const SURFACE = 1.6; // top of the epidermis
const X = { bare: 0, chem: 6, min: 12, thin: 17.3, thick: 18.75, fix: 18 };

// ---------------------------------------------------------------- timing anchors
const T = {
  halfTrue: F("That's only half"),
  chemQ: F("And chemical sunscreen"),
  sunlight: F("Sunlight fires"),
  photons: F("Photons"),
  uvb: F("UVB hits"),
  sunburn: F("That's sunburn"),
  uva: F("UVA goes deeper"),
  collagen: F("breaks down collagen"),
  tan: F("That's tan"),
  enter: F("Now, enter sunscreen"),
  avobenzone: F("avobenzone"),
  slams: F("A photon slams"),
  sponge: F("like a sponge"),
  letsGo: F("Then it lets"),
  heat: F("tiny bit of heat"),
  twist: F("But the real twist"),
  zinc: F("Mineral sunscreen uses"),
  shield: F("Everyone thinks"),
  research: F("Research says"),
  absorbs: F("Zinc oxide absorbs"),
  justLike: F("Just like chemical"),
  whiteCast: F("So why the white"),
  scatter: F("These particles scatter"),
  faceWhite: F("That's what makes"),
  sensitive: F("If your skin"),
  realDiff: F("But the real difference"),
  howMuch: F("It's how much"),
  fingers: F("Two finger lengths"),
  reapply: F("reapply every two"),
  finalQ: F("So was it"),
  amount: F("or the amount"),
};

// ---------------------------------------------------------------- camera
const SHOTS: Shot[] = [
  // Hook: close on mineral-coated skin, photons raining and bouncing.
  { from: 0, pos: [12.25, 2.55, 2.7], target: [12, 1.85, -0.4], drift: [-0.2, -0.1, -0.35] },
  { from: T.halfTrue - 6, pos: [12.05, 2.1, 1.55], target: [12, 1.75, -0.2], drift: [0, 0, -0.15], moveFrames: 20 },
  { from: T.chemQ - 10, pos: [6, 2.9, 4.6], target: [6, 1.85, -0.3], drift: [0.25, -0.1, -0.5], moveFrames: 30 },
  // UV basics on bare skin.
  { from: T.sunlight - 10, pos: [0, 3.0, 8.6], target: [0, 2.25, -1], drift: [0.3, -0.2, -0.8], moveFrames: 32 },
  { from: T.uvb - 10, pos: [0, 2.15, 3.3], target: [0, 1.4, 0], drift: [0.2, 0, -0.3] },
  { from: T.uva - 10, pos: [0, 1.5, 3.2], target: [0, 1.0, 0], drift: [-0.25, 0, -0.3] },
  // Chemical filter.
  { from: T.enter - 10, pos: [6, 3.0, 5.0], target: [6, 1.85, 0], drift: [-0.2, -0.1, -0.5], moveFrames: 34 },
  { from: T.slams - 10, pos: [6.05, 1.98, 1.45], target: [6, 1.76, 0], drift: [0.05, 0, -0.15] },
  { from: T.letsGo - 8, pos: [6, 2.3, 2.4], target: [6, 1.88, -0.1], drift: [0, 0.1, -0.2] },
  // Mineral filter.
  { from: T.twist - 10, pos: [12, 3.0, 5.0], target: [12, 1.85, 0], drift: [0.2, -0.1, -0.4], moveFrames: 34 },
  { from: T.zinc - 6, pos: [12.1, 2.35, 2.6], target: [12, 1.85, -0.3], drift: [-0.1, 0, -0.3] },
  { from: T.research - 8, pos: [12.05, 2.0, 1.35], target: [12, 1.76, -0.15], drift: [0, 0, -0.1] },
  { from: T.absorbs - 6, pos: [12.3, 2.45, 2.5], target: [12, 1.9, -0.3], drift: [-0.25, 0, -0.2] },
  { from: T.whiteCast - 8, pos: [12, 3.4, 5.6], target: [12, 1.95, 0], drift: [0, -0.1, -0.5] },
  { from: T.sensitive - 8, pos: [11.7, 2.7, 4.1], target: [12, 1.85, 0], drift: [0.3, 0, -0.3] },
  // The fix: amount.
  { from: T.realDiff - 10, pos: [X.thin, 2.3, 4.3], target: [X.thin, 1.35, 0], drift: [0, -0.1, -0.4], moveFrames: 32 },
  { from: T.fingers - 8, pos: [X.thick, 2.9, 6.2], target: [X.thick, 2.25, 0], drift: [0, 0, -0.3] },
  { from: T.finalQ - 6, pos: [X.fix, 3.0, 8.4], target: [X.fix, 2.0, 0], drift: [0, 0, -0.4] },
];
const poseAt = makeCameraTrack(SHOTS, DURATION);

// ---------------------------------------------------------------- set data
type Particle = { p: Vec3; r: number };
const MINERAL: Particle[] = (() => {
  const rnd = seeded(7);
  const out: Particle[] = [{ p: [12, SURFACE + 0.13, -0.16], r: 0.16 }];
  for (let i = 0; i < 46; i++) {
    const r = 0.07 + rnd() * 0.06;
    const x = 10.4 + rnd() * 3.2;
    const z = -1.85 + rnd() * 1.78;
    if (Math.abs(x - 12) < 0.3 && z > -0.5) continue;
    out.push({ p: [x, SURFACE + r * 0.8, z], r });
  }
  return out;
})();
// Thin patchy layer at the fix station: a few particles with gaps.
const THIN: Particle[] = (() => {
  const rnd = seeded(31);
  const out: Particle[] = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.08 + rnd() * 0.04;
    out.push({ p: [16.75 + rnd() * 1.1, SURFACE + r * 0.8, -1.8 + rnd() * 1.7], r });
  }
  return out;
})();

/** Avobenzone-like ball-and-stick: two 6-atom rings joined by a short chain. */
const MOL = (() => {
  const atoms: Vec3[] = [];
  const ring = (cx: number) => {
    const start = atoms.length;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      atoms.push([cx + Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0]);
    }
    return start;
  };
  const a0 = ring(-0.55);
  const b0 = ring(0.55);
  const c0 = atoms.length;
  atoms.push([-0.2, 0.06, 0], [0, -0.06, 0], [0.2, 0.06, 0], [0, -0.3, 0]); // chain + O
  const bonds: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    bonds.push([a0 + k, a0 + ((k + 1) % 6)], [b0 + k, b0 + ((k + 1) % 6)]);
  }
  bonds.push([a0, c0], [c0, c0 + 1], [c0 + 1, c0 + 2], [c0 + 2, b0 + 3], [c0 + 1, c0 + 3]);
  return { atoms, bonds };
})();
const UP = new Vector3(0, 1, 0);
const BOND_GEO = MOL.bonds.map(([i, j]) => {
  const a = new Vector3(...MOL.atoms[i]);
  const b = new Vector3(...MOL.atoms[j]);
  const d = b.clone().sub(a);
  return {
    mid: a.clone().add(b).multiplyScalar(0.5).toArray() as Vec3,
    len: d.length(),
    quat: new Quaternion().setFromUnitVectors(UP, d.normalize()),
  };
});
const CHEM_MOLS: { p: Vec3; rot: number; s: number }[] = (() => {
  const rnd = seeded(19);
  const out = [];
  for (let i = 0; i < 14; i++) {
    const x = 4.6 + rnd() * 2.8;
    const z = -1.8 + rnd() * 1.6;
    if (Math.abs(x - 6) < 0.6 && z > -0.6) continue;
    out.push({ p: [x, SURFACE + 0.15, z] as Vec3, rot: rnd() * Math.PI, s: 0.22 });
  }
  return out;
})();
const HERO_MOL: Vec3 = [6, SURFACE + 0.16, 0.06];

// ---------------------------------------------------------------- photons
type Outcome = "bounce" | "absorb" | "pass" | "scatter";
type Photon = {
  spawn: number;
  hit: Vec3;
  outcome: Outcome;
  depth?: number; // for "pass": y where it stops
  color: string;
  dir?: Vec3; // outgoing direction for scatter
  heat?: boolean;
  target?: number; // index of the particle it lands on
};
const TRAVEL = 12;
const IN_DIR: Vec3 = [0.18, -1, 0.05]; // light comes from slightly upper-left

const stream = (
  seed: number,
  from: number,
  to: number,
  every: number,
  make: (rnd: () => number, i: number, spawn: number) => Photon | null,
): Photon[] => {
  const rnd = seeded(seed);
  const out: Photon[] = [];
  let i = 0;
  for (let f = from; f < to; f += every) {
    const spawn = Math.round(f + rnd() * every * 0.6);
    const p = make(rnd, i++, spawn);
    if (p) out.push(p);
  }
  return out;
};
const onParticle = (list: Particle[], k: number): Vec3 => {
  const q = list[k];
  return [q.p[0], q.p[1] + q.r * 0.9, q.p[2]];
};
// Particles near the cut face (visible) — photons aim there.
const FRONT = MINERAL.map((q, i) => ({ q, i })).filter(({ q }) => q.p[2] > -0.9).map(({ i }) => i);

const PHOTONS: Photon[] = [
  // Hook: everything bounces (the myth)…
  ...stream(1, -30, T.halfTrue, 3, (r, _i, s) => {
    const k = FRONT[Math.floor(r() * FRONT.length)];
    return { spawn: s, hit: onParticle(MINERAL, k), outcome: "bounce", color: CORAL, target: k };
  }),
  // …"only half true": now they get soaked in.
  ...stream(2, T.halfTrue, T.chemQ + 10, 4, (r, i, s) => {
    const k = i % 3 === 0 ? 0 : FRONT[Math.floor(r() * FRONT.length)];
    return { spawn: s, hit: onParticle(MINERAL, k), outcome: i % 5 === 2 ? "bounce" : "absorb", color: CORAL, target: k, heat: true };
  }),
  // Chemical teaser: absorbed by the film, heat rises.
  ...stream(3, T.chemQ - 20, T.sunlight, 4, (r, _i, s) => ({
    spawn: s,
    hit: [X.chem - 1.2 + r() * 2.4, SURFACE + 0.3, -0.1 - r() * 1.2],
    outcome: "absorb",
    color: CORAL,
    heat: true,
  })),
  // Bare skin: rain of photons onto the surface.
  ...stream(4, T.sunlight - 20, T.uvb, 4, (r, _i, s) => ({
    spawn: s,
    hit: [X.bare - 1.4 + r() * 2.8, SURFACE, -0.05 - r() * 1.6],
    outcome: "absorb",
    color: r() < 0.5 ? CORAL : UVA_COL,
  })),
  // UVB: stops in the epidermis.
  ...stream(5, T.uvb - 12, T.uva, 5, (r, _i, s) => ({
    spawn: s,
    hit: [X.bare - 1 + r() * 2, SURFACE, 0.03],
    outcome: "pass",
    depth: 1.38 + r() * 0.12,
    color: CORAL,
  })),
  // UVA: goes down to the dermis, into the collagen.
  ...stream(6, T.uva - 12, T.enter, 5, (r, _i, s) => ({
    spawn: s,
    hit: [X.bare - 1 + r() * 2, SURFACE, 0.03],
    outcome: "pass",
    depth: 0.75 + r() * 0.4,
    color: UVA_COL,
  })),
  // Chemical film: absorbed everywhere, heat.
  ...stream(7, T.enter - 20, T.slams, 6, (r, _i, s) => ({
    spawn: s,
    hit: [X.chem - 1.4 + r() * 2.8, SURFACE + 0.3, -0.05 - r() * 1.4],
    outcome: "absorb",
    color: CORAL,
    heat: true,
  })),
  // The hero photon.
  { spawn: T.slams + 4 - TRAVEL, hit: [HERO_MOL[0], HERO_MOL[1] + 0.05, HERO_MOL[2]], outcome: "absorb", color: CORAL },
  // Mineral myth replay: all bounce.
  ...stream(8, T.zinc - 10, T.research, 4, (r, _i, s) => {
    const k = FRONT[Math.floor(r() * FRONT.length)];
    return { spawn: s, hit: onParticle(MINERAL, k), outcome: s > T.shield ? "bounce" : "absorb", color: CORAL, target: k, heat: s <= T.shield };
  }),
  // Reality: about 1 in 8 bounces, the rest are absorbed → heat.
  ...stream(9, T.research - 4, T.whiteCast, 4, (r, i, s) => {
    const k = i % 4 === 0 ? 0 : FRONT[Math.floor(r() * FRONT.length)];
    return { spawn: s, hit: onParticle(MINERAL, k), outcome: i % 8 === 5 ? "bounce" : "absorb", color: CORAL, target: k, heat: true };
  }),
  // Visible light: white rays scatter in every direction.
  ...stream(10, T.whiteCast, T.sensitive + 30, 3, (r, _i, s) => {
    const k = Math.floor(r() * MINERAL.length);
    const a = r() * Math.PI * 2;
    return {
      spawn: s,
      hit: onParticle(MINERAL, k),
      outcome: "scatter",
      color: ["#FFC531", "#3DA5FF", "#FF6FB5", "#5BD67A", "#A78BFA"][Math.floor(r() * 5)],
      dir: [Math.cos(a) * 0.9, 0.5 + r() * 0.7, Math.sin(a) * 0.5 + 0.4],
      target: k,
    };
  }),
  // Thin layer: photons slip through the gaps into the dermis.
  ...stream(11, T.realDiff - 20, T.fingers, 5, (r, i, s) => {
    if (i % 4 === 0) {
      const k = Math.floor(r() * THIN.length);
      return { spawn: s, hit: onParticle(THIN, k), outcome: "absorb", color: CORAL };
    }
    return { spawn: s, hit: [X.thin - 0.5 + r() * 1.0, SURFACE, 0.03], outcome: "pass", depth: 1.0 + r() * 0.35, color: CORAL };
  }),
  // Full layer: everything stopped at the film.
  ...stream(12, T.fingers - 20, DURATION, 5, (r, i, s) => {
    const thin = i % 2 === 0 && s > T.finalQ - 10;
    return thin
      ? { spawn: s, hit: [X.thin - 0.5 + r() * 1.0, SURFACE, 0.03], outcome: "pass", depth: 1.0 + r() * 0.35, color: CORAL }
      : { spawn: s, hit: [X.thick - 0.55 + r() * 1.1, SURFACE + 0.32, -0.05 - r() * 1.2], outcome: "absorb", color: CORAL, heat: true };
  }),
];

const sub = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] - b[0] * k, a[1] - b[1] * k, a[2] - b[2] * k];
const addv = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const IN_LEN = 3.2;

/** Glow (0–1) on mineral particle k from absorbed photons. */
const glowOf = (list: Photon[], k: number, frame: number) => {
  let g = 0;
  for (const p of list) {
    if (p.target !== k || (p.outcome !== "absorb" && p.outcome !== "bounce")) continue;
    const t = frame - (p.spawn + TRAVEL);
    if (t < 0 || t > 24) continue;
    const v = p.outcome === "absorb" ? 1 - t / 24 : 0.35 * (1 - t / 12);
    g = Math.max(g, v);
  }
  return g;
};

// ---------------------------------------------------------------- components
const Streak: React.FC<{ pos: Vec3; dir: Vec3; color: string; opacity: number; len?: number }> = ({
  pos,
  dir,
  color,
  opacity,
  len = 0.55,
}) => {
  const quat = useMemo(() => new Quaternion().setFromUnitVectors(UP, new Vector3(...dir).normalize()), [dir]);
  const tail = addv(pos, new Vector3(...dir).normalize().toArray() as Vec3, -len / 2);
  return (
    <group>
      <mesh position={pos}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} transparent opacity={opacity} toneMapped={false} />
      </mesh>
      <mesh position={tail} quaternion={quat}>
        <cylinderGeometry args={[0.034, 0.006, len, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} transparent opacity={opacity * 0.7} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Photons: React.FC = () => {
  const frame = useCurrentFrame();
  const inDir = new Vector3(...IN_DIR).normalize().toArray() as Vec3;
  const items: React.ReactNode[] = [];
  PHOTONS.forEach((p, i) => {
    const t = frame - p.spawn;
    if (t < 0 || t > TRAVEL + 48) return;
    if (t <= TRAVEL) {
      const pos = sub(p.hit, inDir, IN_LEN * (1 - t / TRAVEL));
      items.push(<Streak key={i} pos={pos} dir={inDir} color={p.color} opacity={1} />);
      return;
    }
    const u = t - TRAVEL;
    if (p.outcome === "bounce" || p.outcome === "scatter") {
      if (u > 16) return;
      const out: Vec3 = p.outcome === "bounce" ? [inDir[0], -inDir[1], inDir[2] + 0.25] : p.dir!;
      const pos = addv(p.hit, new Vector3(...out).normalize().toArray() as Vec3, u * 0.17);
      items.push(<Streak key={i} pos={pos} dir={out} color={p.color} opacity={1 - u / 16} len={p.outcome === "scatter" ? 0.6 : 0.5} />);
    } else if (p.outcome === "pass") {
      const depth = p.depth ?? 1;
      const travel = p.hit[1] - depth;
      const dur = Math.max(4, Math.round(travel * 9));
      if (u <= dur) {
        const pos: Vec3 = [p.hit[0] + inDir[0] * (u / dur) * travel, p.hit[1] - (u / dur) * travel, p.hit[2] + 0.04];
        items.push(<Streak key={i} pos={pos} dir={inDir} color={p.color} opacity={1} />);
      } else if (u <= dur + 12) {
        const k = (u - dur) / 12;
        items.push(
          <mesh key={i} position={[p.hit[0] + inDir[0] * travel, depth, p.hit[2] + 0.04]} scale={0.04 + k * 0.06}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color={p.color} transparent opacity={0.8 * (1 - k)} toneMapped={false} />
          </mesh>,
        );
      }
    } else {
      // absorb: quick flash, then (optionally) a rising heat wisp
      if (u <= 10) {
        const k = u / 10;
        items.push(
          <mesh key={`f${i}`} position={p.hit} scale={0.04 + k * 0.06}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color={p.color} transparent opacity={0.85 * (1 - k)} toneMapped={false} />
          </mesh>,
        );
      }
      if (p.heat && u > 4 && u < 48) {
        const k = (u - 4) / 44;
        items.push(
          <mesh key={`h${i}`} position={[p.hit[0] + Math.sin(u / 5 + i) * 0.05, p.hit[1] + 0.08 + k * 0.45, p.hit[2]]} scale={0.012 + k * 0.014}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color={HEAT} emissive={HEAT} emissiveIntensity={0.6} transparent opacity={0.55 * Math.sin(k * Math.PI)} />
          </mesh>,
        );
      }
    }
  });
  return <>{items}</>;
};

const lerpColor = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
};

const Molecule: React.FC<{ position: Vec3; rot: number; scale: number; excite?: number; jitter?: number }> = ({
  position,
  rot,
  scale,
  excite = 0,
  jitter = 0,
}) => {
  const color = lerpColor(TEAL, CORAL, excite);
  return (
    <group position={position} rotation={[jitter * 0.6, rot, jitter]} scale={scale * (1 + excite * 0.12)}>
      {MOL.atoms.map((a, i) => (
        <mesh key={i} position={a} castShadow>
          <sphereGeometry args={[i === MOL.atoms.length - 1 ? 0.075 : 0.06, 32, 32]} />
          <meshPhysicalMaterial
            color={i === MOL.atoms.length - 1 ? lerpColor("#FFFFFF", CORAL, excite) : color}
            emissive={CORAL}
            emissiveIntensity={excite * 0.9}
            roughness={0.18}
            clearcoat={1}
          />
        </mesh>
      ))}
      {BOND_GEO.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat}>
          <cylinderGeometry args={[0.018, 0.018, b.len, 12]} />
          <meshStandardMaterial color={LOOK.base[1]} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/** Skin slab: fat → dermis → epidermis along the whole path. */
const Skin: React.FC = () => (
  <group>
    {(
      [
        [0.25, 0.5, TISSUE.fat],
        [0.9, 0.8, TISSUE.dermis],
        [1.45, 0.3, TISSUE.epidermis],
      ] as const
    ).map(([y, h, c]) => (
      <RoundedBox key={c} args={[26, h, 2]} radius={0.06} smoothness={4} position={[9, y, -1]} receiveShadow castShadow>
        <meshPhysicalMaterial color={c} roughness={0.6} sheen={0.2} sheenColor="#FFD9C7" />
      </RoundedBox>
    ))}
  </group>
);

/** Wavy collagen fibre made of capsule segments; `broken` 0→1 pulls it apart and greys it. */
const Collagen: React.FC<{ x0: number; y: number; seed: number; broken: number; segs?: number }> = ({ x0, y, seed, broken, segs = 8 }) => {
  const rnd = seeded(seed);
  const color = lerpColor("#FFF3EA", "#9C8F88", broken);
  return (
    <group>
      {Array.from({ length: segs }, (_, i) => {
        const x = x0 + i * 0.36;
        const wob = Math.sin(i * 1.3 + seed) * 0.05;
        const drift = broken * (rnd() - 0.5) * 0.25;
        return (
          <mesh
            key={i}
            position={[x + drift * 0.5, y + wob + drift, 0.03]}
            rotation={[0, 0, Math.PI / 2 + Math.cos(i * 1.3 + seed) * 0.35 + broken * (rnd() - 0.5) * 1.2]}
            scale={1 - broken * 0.35}
          >
            <capsuleGeometry args={[0.035, 0.26, 8, 16]} />
            <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

const BareStation: React.FC = () => {
  const frame = useCurrentFrame();
  const burn = interpolate(frame, [T.uvb + 10, T.sunburn + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const broken = interpolate(frame, [T.collagen, T.collagen + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tan = interpolate(frame, [T.tan, T.tan + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rnd = seeded(5);
  return (
    <group>
      {/* sun */}
      <mesh position={[X.bare - 0.8, 4.4, -2.5]}>
        <sphereGeometry args={[0.7, 48, 48]} />
        <meshStandardMaterial color="#FFE7A8" emissive="#FFD27A" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      {/* sunburn flush over the epidermis */}
      <RoundedBox args={[2.8, 0.31, 2.02]} radius={0.05} position={[X.bare, 1.45, -1]}>
        <meshStandardMaterial color="#E8505B" transparent opacity={burn * 0.45} depthWrite={false} />
      </RoundedBox>
      {/* collagen */}
      <Collagen x0={X.bare - 1.3} y={0.72} seed={1} broken={broken} />
      <Collagen x0={X.bare - 1.45} y={0.95} seed={2} broken={broken} />
      <Collagen x0={X.bare - 1.2} y={1.17} seed={3} broken={broken} />
      {/* melanin at the base of the epidermis */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[X.bare - 1.35 + i * 0.245, 1.34, 0.03 - rnd() * 0.02]} scale={0.035 + tan * 0.025}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshPhysicalMaterial color={lerpColor("#C99A78", "#5A3420", tan)} roughness={0.4} clearcoat={0.5} />
        </mesh>
      ))}
    </group>
  );
};

const ChemStation: React.FC = () => {
  const frame = useCurrentFrame();
  // Hero molecule: soaks the photon up (coral, swells, jitters), then lets it go as heat.
  const hitAt = T.slams + 4;
  const excite =
    frame < hitAt
      ? 0
      : interpolate(frame, [hitAt, hitAt + 8, T.letsGo + 10, T.heat + 20], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const jitter = excite * Math.sin(frame * 1.7) * 0.08;
  const wisps = frame >= T.letsGo + 6 && frame < T.sensitive;
  return (
    <group>
      <RoundedBox args={[3.2, 0.3, 2]} radius={0.08} smoothness={5} position={[X.chem, SURFACE + 0.15, -1]}>
        <meshPhysicalMaterial color={TEAL} roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} transmission={0.55} thickness={0.4} transparent opacity={0.75} />
      </RoundedBox>
      {CHEM_MOLS.map((m, i) => (
        <Molecule key={i} position={m.p} rot={m.rot} scale={m.s} />
      ))}
      <Molecule position={HERO_MOL} rot={0} scale={0.32} excite={excite} jitter={jitter} />
      {wisps &&
        Array.from({ length: 12 }, (_, i) => {
          const life = 54;
          const t = (frame - (T.letsGo + 6) + i * 4.5) % life;
          const k = t / life;
          const fade = interpolate(frame, [T.heat + 70, T.heat + 100], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <mesh key={i} position={[HERO_MOL[0] - 0.2 + (i % 5) * 0.1 + Math.sin(frame / 8 + i) * 0.04, HERO_MOL[1] + 0.12 + k * 0.45, HERO_MOL[2]]} scale={0.015 + k * 0.02}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color={HEAT} emissive={HEAT} emissiveIntensity={0.7} transparent opacity={0.6 * Math.sin(k * Math.PI) * fade} />
            </mesh>
          );
        })}
    </group>
  );
};

const ZincParticle: React.FC<{ q: Particle; glow: number; seed: number }> = ({ q, glow, seed }) => (
  <mesh position={q.p} rotation={[seed, seed * 2, 0]} castShadow>
    <icosahedronGeometry args={[q.r, 3]} />
    <meshPhysicalMaterial
      color={lerpColor("#FAFBFB", "#FFB3A6", glow)}
      emissive={CORAL}
      emissiveIntensity={glow * 0.8}
      roughness={0.25}
      clearcoat={1}
      clearcoatRoughness={0.15}
    />
  </mesh>
);

const MineralStation: React.FC = () => {
  const frame = useCurrentFrame();
  const haze = interpolate(frame, [T.scatter + 10, T.faceWhite + 20], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hazeOut = interpolate(frame, [T.sensitive + 10, T.sensitive + 40], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <group>
      {MINERAL.map((q, i) => (
        <ZincParticle key={i} q={q} seed={i} glow={glowOf(PHOTONS, i, frame)} />
      ))}
      {/* white cast: a milky haze over the coated surface */}
      <RoundedBox args={[3.4, 0.36, 2]} radius={0.1} position={[X.min, SURFACE + 0.17, -1]}>
        <meshStandardMaterial color="#FFFFFF" transparent opacity={haze * hazeOut} depthWrite={false} />
      </RoundedBox>
    </group>
  );
};

const FixStation: React.FC = () => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [T.reapply, T.reapply + 45], [0.001, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strips = interpolate(frame, [T.fingers, T.fingers + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const broken = interpolate(frame, [T.realDiff + 25, T.realDiff + 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <group>
      {THIN.map((q, i) => (
        <ZincParticle key={i} q={q} seed={i + 50} glow={0} />
      ))}
      {/* collagen under the thin layer gets hit by the photons that slip through */}
      <Collagen x0={X.thin - 0.85} y={1.0} seed={7} broken={broken} segs={4} />
      <Collagen x0={X.thin - 0.95} y={1.2} seed={8} broken={broken} segs={4} />
      {/* intact collagen under the full layer, for contrast */}
      <Collagen x0={X.thick - 0.5} y={1.0} seed={9} broken={0} segs={4} />
      <Collagen x0={X.thick - 0.6} y={1.2} seed={10} broken={0} segs={4} />
      {/* tray so the cream strips read against the light background */}
      <RoundedBox args={[1.25, 0.06, 0.75]} radius={0.03} position={[X.thick + 0.05, 2.28, -0.29]} scale={[1, 1, 1]}>
        <meshPhysicalMaterial color={LOOK.base[1]} roughness={0.35} clearcoat={0.6} transparent opacity={strips} />
      </RoundedBox>
      {/* full, even layer */}
      <RoundedBox args={[1.3, 0.32, 2]} radius={0.1} smoothness={5} position={[X.thick, SURFACE + 0.16, -1]}>
        <meshPhysicalMaterial color={TEAL} roughness={0.15} clearcoat={1} transmission={0.5} thickness={0.4} transparent opacity={0.8} />
      </RoundedBox>
      {/* two finger lengths of cream */}
      {[0, 1].map((i) => (
        <mesh key={i} position={[X.thick + 0.05, 2.4, -0.15 - i * 0.28]} rotation={[0, 0, Math.PI / 2]} scale={[1, strips, 1]}>
          <capsuleGeometry args={[0.09, 0.85, 12, 32]} />
          <meshPhysicalMaterial color="#FFFCF6" roughness={0.12} clearcoat={1} />
        </mesh>
      ))}
      {/* 2-hour ring */}
      <group position={[X.thick, 3.1, -0.2]}>
        <mesh>
          <torusGeometry args={[0.32, 0.035, 16, 64]} />
          <meshStandardMaterial color="#DCE5E2" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[-1, 1, 1]}>
          <torusGeometry args={[0.32, 0.05, 16, 64, Math.PI * 2 * fill]} />
          <meshPhysicalMaterial color={GOOD} emissive={GOOD} emissiveIntensity={0.3} clearcoat={1} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

const World: React.FC = () => (
  <>
    <Skin />
    <BareStation />
    <ChemStation />
    <MineralStation />
    <FixStation />
    <Photons />
  </>
);

// ---------------------------------------------------------------- overlays
const CALLOUTS: CalloutSpec[] = [
  { from: F("mirror") - 4, to: T.halfTrue - 4, label: "Like a mirror?", point: onParticle(MINERAL, 0), dx: 150, dy: -330 },
  { from: T.chemQ + 4, to: T.sunlight - 14, label: "Chemical filter", point: [X.chem, SURFACE + 0.3, -0.1], dx: -120, dy: -380 },
  { from: T.photons, to: T.uvb - 14, label: "UV photons", point: [X.bare + 0.2, 3.0, -0.5], dx: 150, dy: -200 },
  { from: T.uvb + 2, to: T.uva - 14, label: "UVB → top layer", point: [X.bare - 0.2, 1.45, 0.03], dx: -60, dy: -420 },
  { from: T.uva + 2, to: T.enter - 14, label: "UVA → collagen", point: [X.bare - 0.1, 0.95, 0.03], dx: -80, dy: -560 },
  { from: T.avobenzone, to: T.slams - 14, label: "Avobenzone", point: HERO_MOL, dx: 130, dy: -360 },
  { from: T.heat, to: T.twist - 14, label: "Tiny bit of heat", point: [HERO_MOL[0] + 0.1, HERO_MOL[1] + 0.35, HERO_MOL[2]], dx: 120, dy: -300 },
  { from: T.zinc + 10, to: T.research - 12, label: "Zinc oxide", point: onParticle(MINERAL, 0), dx: 140, dy: -340 },
  { from: T.absorbs, to: T.whiteCast - 14, label: "Absorbed → heat", point: onParticle(MINERAL, 0), dx: -160, dy: -380 },
  { from: T.scatter, to: T.sensitive - 14, label: "Visible light scatters", point: [X.min, SURFACE + 0.35, -0.3], dx: -170, dy: -420 },
  { from: T.realDiff + 10, to: T.fingers - 14, label: "Too thin", point: [X.thin, SURFACE + 0.1, 0], dx: 140, dy: -380 },
  { from: T.fingers + 8, to: T.finalQ - 12, label: "2 finger lengths", point: [X.thick + 0.05, 2.45, -0.15], dx: -120, dy: -200 },
  { from: T.reapply + 4, to: T.finalQ - 12, label: "Every 2 hours", point: [X.thick + 0.3, 3.15, -0.2], dx: 60, dy: -170 },
  { from: T.finalQ + 6, to: DURATION, label: "Not enough", point: [X.thin, SURFACE + 0.1, 0], dx: 0, dy: 120 },
  { from: T.amount, to: DURATION, label: "Enough", point: [X.thick, SURFACE + 0.1, 0], dx: 0, dy: 120 },
];

const STAGES = [
  { from: 0, label: "The myth", color: LOOK.ink },
  { from: T.sunlight, label: "UV attack", color: CORAL },
  { from: T.enter, label: "Chemical filter", color: TEAL },
  { from: T.twist, label: "Mineral filter", color: LOOK.base[0] },
  { from: T.realDiff, label: "The real fix", color: GOOD },
];

// Sparse sound: whooshes only on the five station-to-station flights, three key pops,
// one riser + impact on the payoff.
const STATION_MOVES = new Set([T.chemQ - 10, T.sunlight - 10, T.enter - 10, T.twist - 10, T.realDiff - 10]);
const CUTS = cutCues(SHOTS).filter((_, i) => STATION_MOVES.has([...SHOTS].sort((a, b) => a.from - b.from)[i + 1].from));
const SFX: SfxCue[] = [
  ...CUTS,
  ...popCues([T.slams + 4, T.research + 8, T.amount], { avoid: CUTS, sound: "pop-light" }),
  { at: T.howMuch, sound: "riser-short", volume: 0.7 },
  { at: T.howMuch, sound: "impact-zoom", volume: 0.8 },
];

/** Closing question: two big option chips. */
const OptionChips: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chip = (at: number, text: string, bg: string, fg: string, border: string) => {
    const k = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 160 } });
    if (frame < at) return null;
    return (
      <div
        style={{
          transform: `scale(${0.6 + 0.4 * k})`,
          opacity: k,
          background: bg,
          color: fg,
          border: `4px solid ${border}`,
          borderRadius: 999,
          padding: "18px 40px",
          fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif",
          fontWeight: 800,
          fontSize: 52,
          letterSpacing: 1,
          boxShadow: "0 10px 30px rgba(22,36,38,0.18)",
        }}
      >
        {text}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 300, left: 0, width: 1080, display: "flex", justifyContent: "center", gap: 36 }}>
      {chip(F("sunscreen that failed"), "SUNSCREEN?", "rgba(255,255,255,0.95)", CORAL, CORAL)}
      {chip(T.amount, "AMOUNT?", TEAL, "#FFFFFF", TEAL)}
    </div>
  );
};

export const SunscreenReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: LOOK.bg }}>
    <Audio src={staticFile("sunscreen-uv/voiceover.mp3")} />
    <SoundEffects cues={SFX} />
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: LOOK.fov, near: 0.05, far: 200 }}>
      <CameraRig poseAt={poseAt} fov={LOOK.fov} />
      <LookEnvironment look={LOOK} />
      <World />
      <LookEffects look={LOOK} />
    </ThreeCanvas>
    <Callouts items={CALLOUTS} poseAt={poseAt} spec={SPEC} variant={LOOK.callout} color={LOOK.ink} plate={LOOK.plate} />
    <StageTracker stages={STAGES} ink={LOOK.ink} />
    <OptionChips />
    <StylishCaptions src="sunscreen-uv/captions.json" keywords={KEYWORDS} variant={LOOK.caption} accent={CORAL} />
  </AbsoluteFill>
);
