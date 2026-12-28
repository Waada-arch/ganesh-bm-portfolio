import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BangalorePalace,
  ChamundiHills,
  ClockTower,
  CurvedBalustrade,
  DataOrb,
  FerrisWheel,
  FlowerPatch,
  GatewayArch,
  Hedge,
  HoloBoard,
  Metro,
  MysorePalace,
  ProjectScreen,
  RiverBridge,
  StraightBalustrade,
  StringLights,
  VidhanaSoudha
} from "./Landmarks";
import { Fountain, GlowSprite, Lamp, MiniDome, Tree, Tower } from "./primitives";
import ScooterGLB from "./ScooterGLB";
import { useCloneStore } from "../store";

/* ----------------------------- shared helpers ----------------------------- */

function Balloon({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stripes = ["#ffb38a", "#ffe0a8", "#e7a2c4", "#b9a3e3"];
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const reduced = useCloneStore.getState().reducedMotion;
    const t = state.clock.elapsedTime * (reduced ? 0.2 : 1);
    node.position.set(
      position[0] + Math.sin(t * 0.18) * 2.2,
      position[1] + Math.sin(t * 0.55) * 0.55,
      position[2] + Math.cos(t * 0.12) * 1.4
    );
    node.rotation.z = Math.sin(t * 0.35) * 0.045;
    node.rotation.y = Math.sin(t * 0.22) * 0.18;
  });
  return (
    <group ref={group} position={position} scale={scale}>
      <mesh position={[0, 4.4, 0]} scale={[0.95, 1.15, 0.95]}>
        <sphereGeometry args={[2.3, 18, 14]} />
        <meshStandardMaterial color="#ffbd8f" roughness={0.55} emissive="#ffae7e" emissiveIntensity={0.18} />
      </mesh>
      {stripes.map((color, i) => (
        <mesh key={color} position={[0, 4.4, 0]} rotation={[0, (i / stripes.length) * Math.PI, 0]} scale={[0.985, 1.185, 0.25]}>
          <sphereGeometry args={[2.3, 14, 12]} />
          <meshStandardMaterial color={color} roughness={0.55} emissive={color} emissiveIntensity={0.12} />
        </mesh>
      ))}
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.42, 0.6, 0.5, 12]} />
        <meshStandardMaterial color="#e7c394" roughness={0.75} />
      </mesh>
      {[
        [-0.4, -0.4],
        [0.4, -0.4],
        [0.4, 0.4],
        [-0.4, 0.4]
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x * 0.9, 0.85, z * 0.9]} rotation={[z * 0.55, 0, -x * 0.55]}>
          <cylinderGeometry args={[0.015, 0.015, 2.5, 4]} />
          <meshStandardMaterial color="#7d6676" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.9, 0.7, 0.9]} />
        <meshStandardMaterial color="#9b6e4e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[1.02, 0.16, 1.02]} />
        <meshStandardMaterial color="#74503c" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.7, 0]}>
        <coneGeometry args={[0.6, 0.6, 10]} />
        <meshStandardMaterial color="#ffe2b8" roughness={0.5} emissive="#ffbe80" emissiveIntensity={0.7} />
      </mesh>
      <GlowSprite position={[0, 2.7, 0]} color="#ffbe82" size={2.2} opacity={0.55} />
    </group>
  );
}

function Bench({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.24, 0]}>
          <boxGeometry args={[0.12, 0.48, 0.66]} />
          <meshStandardMaterial color="#5e4b58" roughness={0.5} metalness={0.25} />
        </mesh>
      ))}
      {[-0.18, 0, 0.18].map((z) => (
        <mesh key={z} position={[0, 0.5, z]}>
          <boxGeometry args={[1.7, 0.07, 0.14]} />
          <meshStandardMaterial color="#b98866" roughness={0.72} />
        </mesh>
      ))}
      {[-0.18, 0, 0.18].map((z) => (
        <mesh key={`b-${z}`} position={[0, 0.86, z - 0.36]}>
          <boxGeometry args={[1.7, 0.15, 0.06]} />
          <meshStandardMaterial color="#b98866" roughness={0.72} />
        </mesh>
      ))}
      {[-0.62, 0.62].map((x) => (
        <mesh key={`p-${x}`} position={[x, 0.78, -0.36]}>
          <boxGeometry args={[0.08, 0.62, 0.08]} />
          <meshStandardMaterial color="#5e4b58" roughness={0.5} metalness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function PennantLine({
  from,
  to,
  count = 14,
  sag = 0.8
}: {
  from: [number, number, number];
  to: [number, number, number];
  count?: number;
  sag?: number;
}) {
  const colors = ["#ff9f8a", "#ffd28f", "#f4a7c0", "#a9c7ee", "#c3b0ec", "#ffe4b5"];
  const saved = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    return Array.from({ length: count }).map((_, i) => {
      const t = (i + 0.5) / count;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      return { pos: p, color: colors[i % colors.length], lean: (i % 2 === 0 ? 1 : -1) * 0.16 };
    });
  }, [from, to, count, sag]);
  return (
    <group>
      {saved.map((flag, i) => (
        <mesh key={i} position={[flag.pos.x, flag.pos.y - 0.26, flag.pos.z]} rotation={[0, 0, flag.lean]}>
          <coneGeometry args={[0.22, 0.62, 4]} />
          <meshStandardMaterial color={flag.color} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Zone 01 — Bengaluru riverside promenade                                   */
/* ========================================================================== */

function HomeZone() {
  const skylineTrees: { p: [number, number, number]; s: number; v: number; palm?: boolean }[] = [
    { p: [-46, 0, -26], s: 1.3, v: 0 },
    { p: [-39, 0, -27], s: 1.05, v: 2, palm: true },
    { p: [-31, 0, -25.6], s: 1.25, v: 1 },
    { p: [-22, 0, -26.5], s: 1.1, v: 3 },
    { p: [11, 0, -26.2], s: 1.15, v: 0 },
    { p: [18, 0, -25.8], s: 1.3, v: 4, palm: true },
    { p: [29, 0, -27], s: 1.1, v: 1 },
    { p: [38, 0, -25.9], s: 1.25, v: 2 },
    { p: [46, 0, -28], s: 1.1, v: 3, palm: true }
  ];
  return (
    <group>
      {/* Promenade deck below the balustrade */}
      <mesh position={[0, -0.22, 18.6]} receiveShadow>
        <boxGeometry args={[120, 0.44, 20.4]} />
        <meshStandardMaterial color="#edd7c6" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.02, 18.4]}>
        <boxGeometry args={[119, 0.04, 3.2]} />
        <meshStandardMaterial color="#e2c4b3" roughness={0.8} />
      </mesh>
      <CurvedBalustrade />

      {/* Lamps and benches along the promenade */}
      {[-15.5, -8.2, -2.2, 9.6, 16.5].map((x, i) => (
        <Lamp key={x} position={[x, 0, 9.7 + Math.abs(x) * 0.07]} scale={0.93 + (i % 2) * 0.08} />
      ))}
      <Bench position={[-5.4, 0, 11.5]} rotation={0.08} />
      <Bench position={[10.8, 0, 11.9]} rotation={-0.12} />
      <Tree position={[-13.6, 0, 13.4]} scale={1.3} variant={0} />
      <Tree position={[13.8, 0, 13.8]} scale={1.42} variant={2} />
      <Tree position={[-20.5, 0, 14.2]} scale={1.15} variant={3} />
      <Tree position={[19.5, 0, 15]} scale={1.2} variant={1} />
      <FlowerPatch center={[-8.6, 0, 9.9]} radiusX={1.4} radiusZ={0.45} count={16} seed={5} />
      <FlowerPatch center={[7.2, 0, 9.8]} radiusX={1.2} radiusZ={0.4} count={14} seed={8} />
      <PennantLine from={[-15.5, 4.55, 9.8]} to={[-2.2, 4.5, 9.6]} count={13} sag={0.7} />
      <PennantLine from={[9.6, 4.5, 9.9]} to={[16.5, 4.55, 10.5]} count={8} sag={0.55} />

      {/* Far bank + lamps */}
      <mesh position={[0, -0.14, -26.4]}>
        <boxGeometry args={[130, 0.5, 6]} />
        <meshStandardMaterial color="#d7bfb3" roughness={0.88} />
      </mesh>
      {[-34, -25, -16, 13, 22, 32, 41].map((x) => (
        <Lamp key={`far-${x}`} position={[x, 0, -25.4]} scale={0.78} />
      ))}
      {skylineTrees.map((t, i) => (
        <Tree key={i} position={t.p} scale={t.s} variant={t.v} palm={t.palm} />
      ))}

      {/* Skyline across the river */}
      <VidhanaSoudha position={[-5.5, 0, -31.5]} scale={1.12} />
      <BangalorePalace position={[25, 0, -40]} scale={0.88} />
      <FerrisWheel position={[41.5, 0, -37.5]} scale={0.94} />
      <RiverBridge />
      <Metro position={[-32, 0, -49]} scale={0.88} />

      {/* Modern Bengaluru towers behind the heritage landmarks */}
      <Tower position={[-29, 0, -52]} size={[6.5, 22, 6.5]} variant={0} />
      <Tower position={[-20.5, 0, -58]} size={[6, 28, 6]} variant={1} />
      <Tower position={[-37, 0, -61]} size={[7.5, 17, 7]} variant={2} accent />
      <Tower position={[10.5, 0, -56]} size={[6.2, 22, 6.2]} variant={3} />
      <Tower position={[17, 0, -50]} size={[6.6, 28, 6.6]} variant={0} accent />
      <Tower position={[33, 0, -60]} size={[7, 18, 7]} variant={2} />
      <Tower position={[47, 0, -49]} size={[5.4, 23, 5.4]} variant={1} />
      <Tower position={[-48, 0, -44]} size={[6, 15, 6]} variant={3} />
      <Tower position={[56, 0, -64]} size={[8, 26, 8]} variant={0} />

      {/* Soft sun haze + balloon */}
      <GlowSprite position={[-18, 11, -44]} color="#ffd39a" size={34} opacity={0.28} />
      <Balloon position={[15, 17.5, -42]} scale={0.92} />

      {/* A little ferry drifting near the far bank */}
      <group position={[-10, -0.2, -16]}>
        <mesh position={[0, 0.36, 0]} scale={[2.6, 1, 0.9]}>
          <capsuleGeometry args={[0.55, 2.7, 4, 10]} />
          <meshStandardMaterial color="#f3e1d1" roughness={0.6} />
        </mesh>
        <mesh position={[-0.3, 0.95, 0]}>
          <boxGeometry args={[1.7, 0.62, 0.9]} />
          <meshStandardMaterial color="#f7eadf" roughness={0.55} />
        </mesh>
        <mesh position={[-0.3, 1.04, 0.47]}>
          <boxGeometry args={[1.2, 0.3, 0.04]} />
          <meshBasicMaterial color="#ffdca8" toneMapped={false} />
        </mesh>
        <mesh position={[1.25, 0.62, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.3, 8]} />
          <meshStandardMaterial color="#c48d78" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/* ========================================================================== */
/*  Zone 02 — Cubbon-style garden courtyard                                   */
/* ========================================================================== */

function AboutZone() {
  const treeSpots: { p: [number, number, number]; s: number; v: number; palm?: boolean }[] = [
    { p: [-11.5, 0, -57], s: 1.4, v: 0 },
    { p: [9.8, 0, -56.4], s: 1.5, v: 2 },
    { p: [-14.5, 0, -66], s: 1.25, v: 3 },
    { p: [12.8, 0, -66.5], s: 1.35, v: 1 },
    { p: [-9, 0, -76], s: 1.4, v: 4, palm: true },
    { p: [8.2, 0, -76.5], s: 1.3, v: 2, palm: true },
    { p: [-19, 0, -72], s: 1.5, v: 0 },
    { p: [17.5, 0, -73], s: 1.5, v: 3 }
  ];
  return (
    <group>
      {/* Courtyard paving */}
      <mesh position={[-1, 0.01, -66]}>
        <boxGeometry args={[8.5, 0.08, 30]} />
        <meshStandardMaterial color="#ecd8c2" roughness={0.82} />
      </mesh>
      <mesh position={[-1, 0.06, -65]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 5.5, 48]} />
        <meshStandardMaterial color="#dabda9" roughness={0.82} />
      </mesh>

      {/* Touring palace peeking above the trees */}
      <BangalorePalace position={[-6, 0, -85]} scale={1.12} />

      {/* Fountain court */}
      <Fountain position={[-1.2, 0, -65]} scale={1.28} />
      <GlowSprite position={[-1.2, 2.6, -65]} color="#ffe2c0" size={5} opacity={0.22} />

      {/* Symmetric hedges + blossom beds */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Hedge position={[side * 6.4, 0, -58]} size={[1.4, 1.15, 5.2]} />
          <Hedge position={[side * 6.4, 0, -70]} size={[1.4, 1.15, 5.2]} />
          <FlowerPatch center={[side * 8.6, 0, -62]} radiusX={1.2} radiusZ={2.1} count={22} seed={side * 7 + 11} />
          <FlowerPatch center={[side * 4.2, 0, -63]} radiusX={0.7} radiusZ={1.9} count={16} seed={side * 5 + 17} />
          <Bench position={[side * 5.4, 0, -74.2]} rotation={side * -0.5} />
        </group>
      ))}

      {[-4.8, 2.6].map((x) => (
        <Lamp key={x} position={[x, 0, -54.5]} scale={0.95} />
      ))}
      <Lamp position={[-1.2, 0, -79]} scale={1.05} />
      {treeSpots.map((t, i) => (
        <Tree key={i} position={t.p} scale={t.s} variant={t.v} palm={t.palm} />
      ))}
      <PennantLine from={[-8, 5.4, -54]} to={[8.8, 5.4, -54]} count={18} sag={1.0} />
      <Metro position={[26, 0, -96]} scale={0.8} />
    </group>
  );
}

/* ========================================================================== */
/*  Zone 03 — Bengaluru tech corridor / observatory                           */
/* ========================================================================== */

function CraftZone() {
  const towers: { p: [number, number, number]; s: [number, number, number]; v: number; accent?: boolean; r?: number }[] = [
    { p: [-13.5, 0, -103], s: [7.2, 25, 7.2], v: 0, accent: true, r: 0.12 },
    { p: [-21.5, 0, -111], s: [7.6, 31, 7.6], v: 1 },
    { p: [-11.8, 0, -122], s: [6.2, 19, 6.2], v: 2, r: 0.2 },
    { p: [-27, 0, -98], s: [6, 17, 6], v: 3 },
    { p: [12.5, 0, -105], s: [7, 27, 7], v: 1, accent: true, r: -0.14 },
    { p: [20.5, 0, -114], s: [8, 34, 8], v: 0 },
    { p: [11, 0, -126], s: [6.4, 21, 6.4], v: 3, r: -0.2 },
    { p: [27, 0, -101], s: [6, 18, 6], v: 2 },
    { p: [-36, 0, -123], s: [8, 28, 8], v: 2 },
    { p: [36, 0, -126], s: [8, 30, 8], v: 0 }
  ];
  return (
    <group>
      {/* Observatory plaza */}
      <mesh position={[-1, 0.02, -108]}>
        <boxGeometry args={[36, 0.12, 27]} />
        <meshStandardMaterial color="#a995bf" roughness={0.55} metalness={0.16} />
      </mesh>
      {[-10, -5, 0, 5, 10].map((x, i) => (
        <mesh key={x} position={[x - 1, 0.09, -108]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.09, 25]} />
          <meshBasicMaterial color={i % 2 === 0 ? "#9fe8f5" : "#ffc7a1"} transparent opacity={0.45} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[-1, 0.07, -108]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.2, 4.62, 56]} />
        <meshBasicMaterial color="#a5ecf7" transparent opacity={0.72} toneMapped={false} />
      </mesh>
      <mesh position={[-1, 0.075, -108]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.4, 7.62, 56]} />
        <meshBasicMaterial color="#ffb7dc" transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* AI core + floating holo panels */}
      <DataOrb position={[-1.2, 7.2, -118.5]} />
      <HoloBoard position={[-8.8, 5.4, -113.5]} rotation={[0, 0.42, 0]} label="SKILLS" sub="09 GROUPS" accent="#8fe7f2" />
      <HoloBoard position={[6.2, 5.8, -116.5]} rotation={[0, -0.44, 0]} label="AI / ML" sub="APPLIED" accent="#ffb5d9" />
      <HoloBoard position={[-1.2, 11.2, -124]} rotation={[0, 0, 0]} label="AGENTS" sub="5-PHASE LOOP" accent="#ffd18f" scale={0.9} />

      {/* Pylons + antenna */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[-1 + side * 12.5, 1.7, -101]}>
            <boxGeometry args={[0.8, 3.4, 0.8]} />
            <meshStandardMaterial color="#766596" roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[-1 + side * 12.5, 4.4, -101]}>
            <boxGeometry args={[0.98, 0.22, 0.98]} />
            <meshBasicMaterial color={side < 0 ? "#9fe8f5" : "#ffb5d9"} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {towers.map((t, i) => (
        <Tower key={i} position={t.p} size={t.s} variant={t.v} accent={t.accent} rotation={t.r ?? 0} />
      ))}
      <Metro position={[-2, 0, -132]} scale={1} />
      {[-8.8, 6.8].map((x) => (
        <Lamp key={x} position={[x, 0, -99.5]} scale={0.95} color="#bfe8ff" />
      ))}
      <Tree position={[-9.8, 0, -100]} scale={1.15} variant={1} palm />
      <Tree position={[7.8, 0, -100.5]} scale={1.2} variant={3} palm />
      <FlowerPatch center={[-1, 0, -100.5]} radiusX={4.2} radiusZ={0.5} count={18} seed={21} />
    </group>
  );
}

/* ========================================================================== */
/*  Zone 04 — Mysuru palace gateway & clock tower plaza                       */
/* ========================================================================== */

function RecordZone() {
  return (
    <group>
      <mesh position={[-1, 0.02, -178]}>
        <boxGeometry args={[36, 0.12, 30]} />
        <meshStandardMaterial color="#e7cdbb" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.075, -176]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.6, 28]} />
        <meshStandardMaterial color="#d8bba9" roughness={0.82} />
      </mesh>
      {[-4.4, 4.4].map((x) => (
        <mesh key={x} position={[x, 0.08, -176]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 28]} />
          <meshStandardMaterial color="#c89f8e" roughness={0.75} />
        </mesh>
      ))}

      <GatewayArch position={[0, 0, -191.5]} scale={1.12} />
      <ClockTower position={[-13, 0, -183.5]} scale={1.08} />
      <GlowSprite position={[0, 8.2, -189.8]} color="#ffd49b" size={12} opacity={0.18} />

      {/* Flag line over the plaza */}
      <PennantLine from={[-12, 8.6, -181]} to={[-4.2, 11.4, -190]} count={12} sag={0.55} />
      <PennantLine from={[4.2, 11.4, -190]} to={[12, 8.6, -181]} count={12} sag={0.55} />

      {[-9.2, -1.2, 8.4].map((x, i) => (
        <Lamp key={x} position={[x, 0, -169]} scale={1.02 + (i % 2) * 0.08} />
      ))}
      {[-7.4, 7.2].map((x) => (
        <Lamp key={`mid-${x}`} position={[x, 0, -183.5]} scale={0.96} />
      ))}
      {[
        [-15.8, -174],
        [15.2, -173],
        [-16.4, -181],
        [15.8, -183],
        [-7.8, -186],
        [7.4, -186.5]
      ].map(([x, z], i) => (
        <Tree key={i} position={[x, 0, z]} scale={1.15 + (i % 3) * 0.12} variant={i} palm={i % 2 === 0} />
      ))}
      <FlowerPatch center={[-11, 0, -174]} radiusX={2.2} radiusZ={3.8} count={30} seed={12} />
      <FlowerPatch center={[10.4, 0, -174.5]} radiusX={2.2} radiusZ={3.8} count={30} seed={14} />
      <Hedge position={[-11, 0, -179.5]} size={[4.4, 0.85, 1.0]} />
      <Hedge position={[10.4, 0, -180]} size={[4.4, 0.85, 1.0]} />

      <ChamundiHills position={[-46, -6, -330]} />
    </group>
  );
}

/* ========================================================================== */
/*  Zone 05 — Mysore Palace forecourt                                         */
/* ========================================================================== */

function WorkZone() {
  const screens: { p: [number, number, number]; r: [number, number, number]; title: string; category: string; index: string; accent: string }[] = [
    { p: [-17.8, 6.4, -230.5], r: [0, 0.42, 0], title: "TrafficSense AI", category: "Computer Vision · Smart City", index: "01", accent: "#2ee6d6" },
    { p: [18.6, 6.5, -231.5], r: [0, -0.42, 0], title: "Flying AI Learning Villa", category: "EdTech · 3D Web · AI", index: "02", accent: "#ff6b3d" },
    { p: [-8.6, 11.8, -239.5], r: [0, 0.16, 0], title: "Bioverse Nexus", category: "Generative AI · Django", index: "03", accent: "#54e6b1", }
  ];
  return (
    <group>
      {/* Forecourt paving + central axis */}
      <mesh position={[0, 0.02, -230]}>
        <boxGeometry args={[76, 0.14, 48]} />
        <meshStandardMaterial color="#e9cfbc" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.1, -229]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 44]} />
        <meshStandardMaterial color="#d5b6a4" roughness={0.8} />
      </mesh>
      {[-18, -9.5, 9.5, 18].map((x) => (
        <mesh key={x} position={[x, 0.105, -229]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.16, 44]} />
          <meshStandardMaterial color="#c39b89" roughness={0.78} />
        </mesh>
      ))}

      <MysorePalace position={[0, 0, -254]} scale={1.25} />
      <GlowSprite position={[0, 23, -246]} color="#ffb56e" size={22} opacity={0.2} />

      {/* Forecourt fountains */}
      <Fountain position={[-13.2, 0, -226.5]} scale={1.05} />
      <Fountain position={[13.2, 0, -226.5]} scale={1.05} />
      <GlowSprite position={[-13.2, 2.3, -226.5]} color="#ffe5c4" size={4.4} opacity={0.24} />
      <GlowSprite position={[13.2, 2.3, -226.5]} color="#ffe5c4" size={4.4} opacity={0.24} />

      {/* Flanking gardens */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Hedge position={[side * 27.5, 0, -216]} size={[2.2, 1.25, 9]} />
          <Hedge position={[side * 27.5, 0, -230]} size={[2.2, 1.25, 9]} />
          <FlowerPatch center={[side * 8.8, 0, -214.5]} radiusX={2.1} radiusZ={2.4} count={26} seed={side * 9 + 31} />
          <FlowerPatch center={[side * 8.8, 0, -237.5]} radiusX={2.0} radiusZ={2.0} count={22} seed={side * 5 + 39} />
          <Hedge position={[side * 8.8, 0, -210.8]} size={[5.4, 0.8, 0.8]} />
        </group>
      ))}

      {[-9, -4.6, 4.6, 9].map((x, i) => (
        <Lamp key={x} position={[x, 0, -213.2]} scale={1.0 + (i % 2) * 0.08} />
      ))}
      {[-11.8, 11.8].map((x) => (
        <Lamp key={`p-${x}`} position={[x, 0, -239]} scale={1.05} />
      ))}
      {[-32, -25, 25, 32].map((x, i) => (
        <Tree key={`t-${x}`} position={[x, 0, -210 - (i % 2) * 3]} scale={1.35} variant={i} palm={i % 2 === 1} />
      ))}
      {[-33, 33].map((x, i) => (
        <Tree key={`t2-${x}`} position={[x, 0, -236 - i * 2]} scale={1.3} variant={i + 2} />
      ))}

      {screens.map((s) => (
        <ProjectScreen
          key={s.title}
          position={s.p}
          rotation={s.r}
          title={s.title}
          category={s.category}
          index={s.index}
          accent={s.accent}
          scale={0.96}
        />
      ))}
      <ChamundiHills position={[-50, -8, -348]} />
    </group>
  );
}

/* ========================================================================== */
/*  Zone 06 — Mysuru rooftop at dusk                                          */
/* ========================================================================== */

function ContactZone() {
  return (
    <group>
      {/* Rooftop terrace */}
      <mesh position={[0, -0.26, -310]}>
        <boxGeometry args={[46, 0.52, 46]} />
        <meshStandardMaterial color="#574766" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.02, -310]}>
        <boxGeometry args={[42.5, 0.04, 42.5]} />
        <meshStandardMaterial color="#6a5678" roughness={0.72} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, 0.055, -329 + i * 6.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.07, 42]} />
          <meshBasicMaterial color="#ffd9b8" transparent opacity={0.16} toneMapped={false} />
        </mesh>
      ))}

      {/* Parapet balustrades */}
      <StraightBalustrade position={[0, 0, -331]} width={42} height={1.18} color="#d9c1c9" />
      <group position={[-21, 0, -310]} rotation={[0, Math.PI / 2, 0]}>
        <StraightBalustrade position={[0, 0, 0]} width={42} height={1.18} color="#d9c1c9" />
      </group>
      <group position={[21, 0, -310]} rotation={[0, Math.PI / 2, 0]}>
        <StraightBalustrade position={[0, 0, 0]} width={42} height={1.18} color="#d9c1c9" />
      </group>

      {/* Festoon lights overhead */}
      <StringLights from={[-19, 7.2, -330]} to={[19, 7.2, -330]} sag={1.7} bulbs={24} />
      <StringLights from={[-19, 7.8, -315]} to={[19, 7.8, -315]} sag={1.9} bulbs={24} />
      <StringLights from={[-19, 7.8, -315]} to={[-19, 7.2, -330]} sag={1.0} bulbs={10} />
      <StringLights from={[19, 7.8, -315]} to={[19, 7.2, -330]} sag={1.0} bulbs={10} />

      {/* Rooftop posts holding the lights */}
      {[
        [-19, -330],
        [19, -330],
        [-19, -315],
        [19, -315]
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 7, 8]} />
            <meshStandardMaterial color="#4a3e56" roughness={0.6} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.28, 0.36, 0.5, 10]} />
            <meshStandardMaterial color="#4a3e56" roughness={0.6} metalness={0.25} />
          </mesh>
          <GlowSprite position={[0, 7.1, 0]} color="#ffd39a" size={1.6} opacity={0.5} />
        </group>
      ))}

      <Lamp position={[-16, 0, -326]} scale={1.0} />
      <Lamp position={[16.5, 0, -326]} scale={1.0} />
      <Lamp position={[-17, 0, -294]} scale={0.95} />

      {/* Low lounge island + lantern */}
      <group position={[-11.5, 0, -321]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[5.6, 0.3, 2.2]} />
          <meshStandardMaterial color="#7c5c6c" roughness={0.72} />
        </mesh>
        {[-2.2, 2.2].map((x) => (
          <mesh key={x} position={[x, 0.16, 0]}>
            <boxGeometry args={[0.5, 0.32, 1.8]} />
            <meshStandardMaterial color="#3d3048" roughness={0.7} />
          </mesh>
        ))}
        {[-1.4, 0.2, 1.6].map((x) => (
          <mesh key={x} position={[x, 0.68, 0]}>
            <boxGeometry args={[0.95, 0.24, 1.8]} />
            <meshStandardMaterial color="#e2a48d" roughness={0.8} />
          </mesh>
        ))}
      </group>
      <group position={[-6.4, 0, -322]}>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.36, 0.46, 0.76, 10]} />
          <meshStandardMaterial color="#4a3c57" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <sphereGeometry args={[0.3, 12, 10]} />
          <meshBasicMaterial color="#ffe0aa" toneMapped={false} />
        </mesh>
        <GlowSprite position={[0, 1.0, 0]} color="#ffc47e" size={2.8} opacity={0.55} />
      </group>

      {/* Potted palms + planters */}
      {[
        [-18.5, -327],
        [18.2, -326.5],
        [-18, -304],
        [18, -303.5]
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.86, 0.66, 1.1, 12]} />
            <meshStandardMaterial color="#c98e78" roughness={0.8} />
          </mesh>
          <Tree position={[0, 0.95, 0]} scale={1.08 + (i % 2) * 0.12} variant={i} palm />
        </group>
      ))}

      {/* Parked scooter at the edge of the roof */}
      <group position={[8.4, 0.02, -315.5]} rotation={[0, -0.96, 0]} scale={0.92}>
        <ScooterGLB parked />
      </group>

      {/* Dasara-lit palace + Chamundi Hills across the dusk skyline */}
      <MysorePalace position={[0, -0.4, -364]} scale={1.04} />
      <GlowSprite position={[0, 17, -356]} color="#ffb56e" size={26} opacity={0.24} />
      <ChamundiHills position={[8, -6, -440]} />
      <Tower position={[-30, 0, -354]} size={[5.2, 15, 5.2]} variant={1} />
      <Tower position={[-42, 0, -362]} size={[6.4, 22, 6.4]} variant={0} />
      <Tower position={[30, 0, -357]} size={[5.6, 17, 5.6]} variant={3} />
      <Tower position={[43, 0, -365]} size={[6.6, 24, 6.6]} variant={2} />
      <Tower position={[-55, 0, -368]} size={[7.2, 18, 7.2]} variant={3} />
      <Tower position={[57, 0, -370]} size={[7.4, 20, 7.4]} variant={1} />
    </group>
  );
}

/* ========================================================================== */
/*  World scene root                                                          */
/* ========================================================================== */

export default function WorldScene() {
  const quality = useCloneStore((s) => s.quality);
  const low = quality === "low";
  return (
    <group>
      {/* Continuous Karnataka ground plane beyond the river bank */}
      <mesh position={[0, -0.1, -252]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[320, 456]} />
        <meshStandardMaterial color="#678772" roughness={0.96} />
      </mesh>
      {/* Grass verge strips and connecting path between zones */}
      <mesh position={[-1, 0.005, -137]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 70]} />
        <meshStandardMaterial color="#cbb9a6" roughness={0.9} />
      </mesh>

      <HomeZone />
      <AboutZone />
      <CraftZone />
      <RecordZone />
      <WorkZone />
      <ContactZone />

      {low ? null : (
        <>
          {/* Mid-journey fillers so flights never look empty */}
          <Tree position={[-22, 0, -46]} scale={1.5} variant={1} />
          <Tree position={[21, 0, -58]} scale={1.4} variant={3} />
          <Tree position={[-25, 0, -136]} scale={1.5} variant={0} />
          <Tree position={[20, 0, -141]} scale={1.35} variant={2} />
          <Tree position={[-17, 0, -150]} scale={1.3} variant={1} palm />
          <Tree position={[16, 0, -152]} scale={1.3} variant={4} palm />
          <Tower position={[-48, 0, -96]} size={[8, 26, 8]} variant={2} />
          <Tower position={[48, 0, -84]} size={[8, 23, 8]} variant={1} accent />
          <Tower position={[-44, 0, -186]} size={[7, 18, 7]} variant={0} />
          <Tower position={[46, 0, -190]} size={[7.5, 22, 7.5]} variant={3} accent />
          <MiniDome position={[-28, 0, -84]} radius={1.4} drumHeight={2} color="#f0d1ad" trim="#d69d6f" />
        </>
      )}
    </group>
  );
}
