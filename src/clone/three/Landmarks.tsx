import { useLayoutEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GlowSprite, Lamp, MiniDome, Tree, Tower } from "./primitives";
import { useCloneStore } from "../store";

/* ========================================================================== */
/*  Vidhana Soudha–inspired neo-Dravidian landmark (original procedural model)  */
/* ========================================================================== */

export function VidhanaSoudha({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stone = "#f0d3b3";
  const stoneLight = "#f8e2c8";
  const stoneDeep = "#dfb894";
  const columns = useMemo(() => Array.from({ length: 11 }).map((_, i) => -7 + i * 1.4), []);
  const sideWindows = useMemo(() => [-11, -9.5, -8, 8, 9.5, 11], []);
  return (
    <group position={position} scale={scale}>
      {/* Plinth + steps */}
      <mesh position={[0, 0.3, 0.8]}>
        <boxGeometry args={[27, 0.6, 9.4]} />
        <meshStandardMaterial color={stoneDeep} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.65, 4.9]}>
        <boxGeometry args={[21, 0.7, 2.2]} />
        <meshStandardMaterial color={stone} roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.05, 5.5]}>
        <boxGeometry args={[19, 0.6, 1.6]} />
        <meshStandardMaterial color={stoneLight} roughness={0.82} />
      </mesh>

      {/* Main block + wings */}
      <mesh position={[0, 3.85, 0]}>
        <boxGeometry args={[24.5, 6.1, 7.8]} />
        <meshStandardMaterial color={stone} roughness={0.82} />
      </mesh>
      <mesh position={[-10.3, 3.55, 4.2]}>
        <boxGeometry args={[4.4, 5.5, 1]} />
        <meshStandardMaterial color={stoneLight} roughness={0.82} />
      </mesh>
      <mesh position={[10.3, 3.55, 4.2]}>
        <boxGeometry args={[4.4, 5.5, 1]} />
        <meshStandardMaterial color={stoneLight} roughness={0.82} />
      </mesh>

      {/* Portico columns */}
      {columns.map((x) => (
        <group key={x}>
          <mesh position={[x, 4.15, 5.2]}>
            <cylinderGeometry args={[0.24, 0.3, 4.6, 10]} />
            <meshStandardMaterial color={stoneLight} roughness={0.78} />
          </mesh>
          <mesh position={[x, 1.72, 5.2]}>
            <cylinderGeometry args={[0.38, 0.44, 0.35, 10]} />
            <meshStandardMaterial color={stoneDeep} roughness={0.8} />
          </mesh>
          <mesh position={[x, 6.5, 5.2]}>
            <boxGeometry args={[0.72, 0.34, 0.72]} />
            <meshStandardMaterial color={stoneDeep} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Portico entablature + terrace */}
      <mesh position={[0, 6.95, 5.2]}>
        <boxGeometry args={[16.4, 0.72, 2.6]} />
        <meshStandardMaterial color={stoneLight} roughness={0.8} />
      </mesh>
      <mesh position={[0, 7.45, 4.4]}>
        <boxGeometry args={[17.2, 0.32, 4]} />
        <meshStandardMaterial color={stone} roughness={0.8} />
      </mesh>
      <mesh position={[0, 8.25, 5.2]}>
        <boxGeometry args={[15.2, 0.26, 2.2]} />
        <meshStandardMaterial color={stone} roughness={0.8} />
      </mesh>
      {columns.slice(0, 8).map((_, i) => (
        <mesh key={i} position={[-6.3 + i * 1.8, 7.85, 5.2]}>
          <boxGeometry args={[0.6, 0.48, 0.6]} />
          <meshStandardMaterial color={stoneLight} roughness={0.8} />
        </mesh>
      ))}

      {/* Corner chhatris */}
      <MiniDome position={[-9.2, 6.95, 2.2]} radius={1.35} drumHeight={1.6} color={stoneLight} trim={stoneDeep} />
      <MiniDome position={[9.2, 6.95, 2.2]} radius={1.35} drumHeight={1.6} color={stoneLight} trim={stoneDeep} />
      <MiniDome position={[-24.0, 5.0, 1.6]} radius={1.1} drumHeight={1.4} color={stone} trim={stoneDeep} />
      <MiniDome position={[24.0, 5.0, 1.6]} radius={1.1} drumHeight={1.4} color={stone} trim={stoneDeep} />

      {/* Central grand dome */}
      <mesh position={[0, 9.1, 0.4]}>
        <boxGeometry args={[8.4, 1.9, 6.6]} />
        <meshStandardMaterial color={stoneLight} roughness={0.8} />
      </mesh>
      <mesh position={[0, 11.1, 0.4]}>
        <cylinderGeometry args={[2.65, 2.95, 2.4, 20]} />
        <meshStandardMaterial color={stoneLight} roughness={0.75} />
      </mesh>
      <mesh position={[0, 12.35, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.72, 0.18, 8, 26]} />
        <meshStandardMaterial color={stoneDeep} roughness={0.6} />
      </mesh>
      <mesh position={[0, 12.3, 0.4]} scale={[1, 0.9, 1]}>
        <sphereGeometry args={[2.85, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={stoneLight} roughness={0.62} emissive="#ffbf7a" emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0, 15.25, 0.4]}>
        <cylinderGeometry args={[0.16, 0.3, 1.2, 10]} />
        <meshStandardMaterial color="#f4c66d" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 16.0, 0.4]}>
        <sphereGeometry args={[0.36, 12, 10]} />
        <meshStandardMaterial color="#f6cd7d" roughness={0.3} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.25} />
      </mesh>

      {/* Deep window recesses on the wings */}
      {sideWindows.map((x) => (
        <mesh key={x} position={[x, 4.0, 4.46]}>
          <planeGeometry args={[0.62, 2.1]} />
          <meshBasicMaterial color={x < 0 ? "#9a6f6f" : "#ffd38f"} toneMapped={false} />
        </mesh>
      ))}
      {[-10.5, -9, -7.5, -6, 6, 7.5, 9, 10.5].map((x) => (
        <mesh key={`dent-${x}`} position={[x, 5.3, 3.92]}>
          <boxGeometry args={[0.5, 0.5, 0.25]} />
          <meshStandardMaterial color={stoneDeep} roughness={0.85} />
        </mesh>
      ))}

      {/* Balustrade on the terrace */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={`bal-${i}`} position={[-7.2 + i * 1.8, 7.85, 6.28]}>
          <boxGeometry args={[0.34, 0.52, 0.34]} />
          <meshStandardMaterial color={stoneLight} roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Bangalore Palace–inspired turreted stone palace                            */
/* ========================================================================== */

export function BangalorePalace({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stone = "#dcbfc2";
  const stoneDark = "#c2a2ac";
  const roof = "#a57686";
  const merlons = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let i = 0; i < 9; i += 1) list.push([-6.4 + i * 1.6, 5.35, 3.75]);
    for (let i = 0; i < 4; i += 1) {
      list.push([-2.65, 8.75 + 0.0, 3.35 - i * 1.7]);
      list.push([2.65, 8.75 + 0.0, 3.35 - i * 1.7]);
    }
    return list;
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[17, 0.6, 10.4]} />
        <meshStandardMaterial color={stoneDark} roughness={0.85} />
      </mesh>
      {/* Main body */}
      <mesh position={[0, 2.9, 0]}>
        <boxGeometry args={[15, 4.6, 8.4]} />
        <meshStandardMaterial color={stone} roughness={0.84} />
      </mesh>
      {/* Central keep */}
      <mesh position={[0, 5.1, -0.3]}>
        <boxGeometry args={[6.4, 7.4, 7.2]} />
        <meshStandardMaterial color={stone} roughness={0.84} />
      </mesh>
      {/* Gothic windows on main body */}
      {[-5.4, -3.8, 3.8, 5.4].map((x) => (
        <group key={x}>
          <mesh position={[x, 3.1, 4.24]}>
            <planeGeometry args={[0.82, 2.2]} />
            <meshBasicMaterial color="#ffd696" toneMapped={false} />
          </mesh>
          <mesh position={[x, 4.25, 4.28]}>
            <torusGeometry args={[0.41, 0.12, 5, 12, Math.PI]} />
            <meshStandardMaterial color={stoneDark} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Keep windows */}
      {[-1.5, 0, 1.5].map((x) => (
        <mesh key={x} position={[x, 5.6, 3.34]}>
          <planeGeometry args={[0.72, 2.5]} />
          <meshBasicMaterial color={x === 0 ? "#ffdfa8" : "#8d6c7f"} toneMapped={false} />
        </mesh>
      ))}

      {/* Low turrets + conical roofs */}
      {[-7.0, 7.0].map((x) => (
        <group key={x} position={[x, 0, 3.2]}>
          <mesh position={[0, 4.2, 0]}>
            <cylinderGeometry args={[1.38, 1.55, 8.4, 14]} />
            <meshStandardMaterial color={stone} roughness={0.84} />
          </mesh>
          <mesh position={[0, 8.5, 0]}>
            <torusGeometry args={[1.5, 0.16, 6, 16]} />
            <meshStandardMaterial color={stoneDark} roughness={0.8} />
          </mesh>
          <mesh position={[0, 10.2, 0]}>
            <coneGeometry args={[1.72, 2.8, 12]} />
            <meshStandardMaterial color={roof} roughness={0.7} />
          </mesh>
          <mesh position={[0, 11.75, 0]}>
            <coneGeometry args={[0.14, 0.9, 8]} />
            <meshStandardMaterial color="#f1c36b" roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Rear corner towers */}
      {[-7.0, 7.0].map((x) => (
        <group key={`rear-${x}`} position={[x, 0, -3.2]}>
          <mesh position={[0, 4.6, 0]}>
            <cylinderGeometry args={[1.2, 1.36, 9.2, 12]} />
            <meshStandardMaterial color={stoneDark} roughness={0.85} />
          </mesh>
          <mesh position={[0, 10.7, 0]}>
            <coneGeometry args={[1.55, 2.6, 10]} />
            <meshStandardMaterial color={roof} roughness={0.72} />
          </mesh>
        </group>
      ))}

      {/* Central tower + pointed roof */}
      <mesh position={[0, 9.6, -0.3]}>
        <boxGeometry args={[4.2, 1.6, 4.6]} />
        <meshStandardMaterial color={stoneDark} roughness={0.82} />
      </mesh>
      <mesh position={[0, 13.0, -0.3]}>
        <coneGeometry args={[3.3, 4.6, 4]} />
        <meshStandardMaterial color={roof} roughness={0.68} />
      </mesh>
      <mesh position={[0, 15.6, -0.3]}>
        <coneGeometry args={[0.16, 1.2, 8]} />
        <meshStandardMaterial color="#f1c36b" roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Crenellations */}
      {merlons.map(([x, y, z], i) => (
        <mesh key={`m-${i}`} position={[x, y, z]}>
          <boxGeometry args={[0.52, 0.58, 0.42]} />
          <meshStandardMaterial color={stoneDark} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Mysore Palace–inspired Indo-Saracenic palace                               */
/* ========================================================================== */

function PalaceWindow({ x, y, z, w = 1.15, h = 2.5, lit = true }: { x: number; y: number; z: number; w?: number; h?: number; lit?: boolean }) {
  return (
    <group position={[x, y, z]}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={lit ? "#ffd48a" : "#8f6b78"} toneMapped={false} />
      </mesh>
      {/* arch head */}
      <mesh position={[0, h / 2, 0.02]}>
        <torusGeometry args={[w / 2, 0.12, 5, 12, Math.PI]} />
        <meshBasicMaterial color={lit ? "#ffe0a6" : "#caa48e"} toneMapped={false} />
      </mesh>
      {/* mullions */}
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[0.08, h, 0.05]} />
        <meshStandardMaterial color="#b8866c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[w, 0.08, 0.05]} />
        <meshStandardMaterial color="#b8866c" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function MysorePalace({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const wall = "#f1cfa9";
  const wallLight = "#f8dfbf";
  const wallDeep = "#d9ac8a";
  const trim = "#d39469";
  const porticoColumns = useMemo(() => [-6.4, -4.3, -2.1, 0, 2.1, 4.3, 6.4], []);
  const wingWindows = useMemo(
    () => [-24.2, -22.2, -20.2, -17.7, -15.4, 15.4, 17.7, 20.2, 22.2, 24.2],
    []
  );
  return (
    <group position={position} scale={scale}>
      {/* Plinth */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[54, 1.3, 17]} />
        <meshStandardMaterial color={wallDeep} roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.4, 1.5]}>
        <boxGeometry args={[46, 0.35, 15.5]} />
        <meshStandardMaterial color={wallLight} roughness={0.82} />
      </mesh>

      {/* Main volumes */}
      <mesh position={[0, 5.35, 0]}>
        <boxGeometry args={[27, 8.1, 13]} />
        <meshStandardMaterial color={wall} roughness={0.8} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 19.4, 4.45, -0.4]}>
            <boxGeometry args={[12.6, 6.3, 11.4]} />
            <meshStandardMaterial color={wall} roughness={0.82} />
          </mesh>
          <mesh position={[side * 25.4, 5.25, 0.3]}>
            <boxGeometry args={[6.6, 7.9, 12]} />
            <meshStandardMaterial color={wallLight} roughness={0.8} />
          </mesh>
          {/* Wing cornice */}
          <mesh position={[side * 19.4, 7.7, -0.3]}>
            <boxGeometry args={[13.2, 0.45, 12]} />
            <meshStandardMaterial color={trim} roughness={0.72} />
          </mesh>
          <mesh position={[side * 25.4, 9.35, 0.3]}>
            <boxGeometry args={[7.2, 0.42, 12.6]} />
            <meshStandardMaterial color={trim} roughness={0.72} />
          </mesh>
          {/* Balcony rail on wings */}
          <mesh position={[side * 19.4, 7.98, 5.55]}>
            <boxGeometry args={[12.8, 0.24, 0.26]} />
            <meshStandardMaterial color={wallDeep} roughness={0.75} />
          </mesh>
          {/* Balcony brackets / crenellations */}
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} position={[side * (14.4 + i * 1.25), 8.2, 5.5]}>
              <boxGeometry args={[0.5, 0.5, 0.38]} />
              <meshStandardMaterial color={wallDeep} roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Central cornice and frieze */}
      <mesh position={[0, 9.45, 0]}>
        <boxGeometry args={[28, 0.5, 14]} />
        <meshStandardMaterial color={trim} roughness={0.72} />
      </mesh>
      <mesh position={[0, 8.65, 6.55]}>
        <boxGeometry args={[15.4, 0.65, 0.5]} />
        <meshStandardMaterial color={wallLight} roughness={0.78} />
      </mesh>

      {/* Portico columns and arches */}
      {porticoColumns.map((x) => (
        <group key={x}>
          <mesh position={[x, 4.35, 7.15]}>
            <cylinderGeometry args={[0.36, 0.42, 5.6, 12]} />
            <meshStandardMaterial color={wallLight} roughness={0.78} />
          </mesh>
          <mesh position={[x, 1.68, 7.15]}>
            <boxGeometry args={[1.1, 0.55, 1.1]} />
            <meshStandardMaterial color={wallDeep} roughness={0.8} />
          </mesh>
          <mesh position={[x, 7.25, 7.15]}>
            <boxGeometry args={[1.05, 0.42, 1.05]} />
            <meshStandardMaterial color={trim} roughness={0.75} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }).map((_, i) => {
        const x = -5.35 + i * 2.14;
        return (
          <mesh key={`arch-${i}`} position={[x, 7.55, 7.12]}>
            <torusGeometry args={[1.07, 0.24, 7, 16, Math.PI]} />
            <meshStandardMaterial color={wallLight} roughness={0.78} />
          </mesh>
        );
      })}
      {/* Portico roof / balcony */}
      <mesh position={[0, 8.95, 6.9]}>
        <boxGeometry args={[16.4, 0.6, 3.3]} />
        <meshStandardMaterial color={wallLight} roughness={0.8} />
      </mesh>
      {Array.from({ length: 11 }).map((_, i) => (
        <mesh key={`pbal-${i}`} position={[-7.5 + i * 1.5, 9.48, 8.32]}>
          <boxGeometry args={[0.48, 0.52, 0.34]} />
          <meshStandardMaterial color={wallDeep} roughness={0.8} />
        </mesh>
      ))}

      {/* Grand central dome */}
      <mesh position={[0, 11.4, -0.5]}>
        <cylinderGeometry args={[5.2, 5.7, 3.6, 24]} />
        <meshStandardMaterial color={wallLight} roughness={0.78} />
      </mesh>
      <mesh position={[0, 10.5, -0.5]}>
        <boxGeometry args={[12.2, 1.8, 11.2]} />
        <meshStandardMaterial color={wall} roughness={0.8} />
      </mesh>
      <mesh position={[0, 13.3, -0.5]}>
        <cylinderGeometry args={[4.25, 4.65, 4.3, 24]} />
        <meshStandardMaterial color={wallLight} roughness={0.74} />
      </mesh>
      <mesh position={[0, 13.7, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.38, 0.26, 8, 28]} />
        <meshStandardMaterial color={trim} roughness={0.58} emissive="#ffac59" emissiveIntensity={0.16} />
      </mesh>
      <mesh position={[0, 15.35, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.32, 0.2, 8, 28]} />
        <meshStandardMaterial color={trim} roughness={0.58} emissive="#ffac59" emissiveIntensity={0.16} />
      </mesh>
      <mesh position={[0, 15.4, -0.5]} scale={[1, 0.96, 1]}>
        <sphereGeometry args={[4.3, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={wallLight} roughness={0.55} emissive="#ffb165" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 19.75, -0.5]}>
        <cylinderGeometry args={[0.3, 0.48, 1.5, 12]} />
        <meshStandardMaterial color="#f3bf62" roughness={0.32} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.28} />
      </mesh>
      <mesh position={[0, 20.75, -0.5]}>
        <sphereGeometry args={[0.52, 14, 12]} />
        <meshStandardMaterial color="#f7ca75" roughness={0.28} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 21.7, -0.5]}>
        <coneGeometry args={[0.16, 1.3, 10]} />
        <meshStandardMaterial color="#f7ca75" roughness={0.3} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.3} />
      </mesh>
      <GlowSprite position={[0, 16.6, 0.5]} color="#ffbe7a" size={13} opacity={0.3} />

      {/* Flanking domes */}
      <MiniDome position={[-10.8, 9.7, -0.2]} radius={2.1} drumHeight={2.1} color={wallLight} trim={trim} />
      <MiniDome position={[10.8, 9.7, -0.2]} radius={2.1} drumHeight={2.1} color={wallLight} trim={trim} />
      <MiniDome position={[-20.0, 7.9, -0.4]} radius={1.65} drumHeight={1.8} color={wallLight} trim={trim} />
      <MiniDome position={[20.0, 7.9, -0.4]} radius={1.65} drumHeight={1.8} color={wallLight} trim={trim} />
      <MiniDome position={[-25.8, 9.45, 0.3]} radius={1.5} drumHeight={1.7} color={wallLight} trim={trim} />
      <MiniDome position={[25.8, 9.45, 0.3]} radius={1.5} drumHeight={1.7} color={wallLight} trim={trim} />

      {/* Glowing façade windows */}
      {wingWindows.map((x, i) => (
        <PalaceWindow key={x} x={x} y={4.8} z={x > 0 ? 5.48 : 5.48} w={1.2} h={2.7} lit={i % 4 !== 1} />
      ))}
      {[-9.2, -8.0, 8.0, 9.2].map((x, i) => (
        <PalaceWindow key={x} x={x} y={5.1} z={6.55} w={0.95} h={2.5} lit={i !== 2} />
      ))}
      {[-22.2, 22.2].map((x) => (
        <PalaceWindow key={`upper-${x}`} x={x} y={7.8} z={6.34} w={0.95} h={1.8} lit />
      ))}
      {[-11.8, 11.8].map((x) => (
        <PalaceWindow key={`grand-${x}`} x={x} y={7.5} z={6.6} w={1.2} h={2.2} lit />
      ))}

      {/* Warm ground glow */}
      <GlowSprite position={[-16, 1.2, 6]} color="#ffb976" size={9} opacity={0.2} />
      <GlowSprite position={[16, 1.2, 6]} color="#ffb976" size={9} opacity={0.2} />
    </group>
  );
}

/* ========================================================================== */
/*  Civic clock tower + palace gateway                                         */
/* ========================================================================== */

export function ClockTower({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stone = "#e7c3a7";
  const stoneLight = "#f4d9bd";
  const deep = "#c58f78";
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[4.6, 1, 4.6]} />
        <meshStandardMaterial color={deep} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[3.9, 0.4, 3.9]} />
        <meshStandardMaterial color={stoneLight} roughness={0.82} />
      </mesh>
      <mesh position={[0, 5.3, 0]}>
        <boxGeometry args={[3.0, 8.0, 3.0]} />
        <meshStandardMaterial color={stone} roughness={0.82} />
      </mesh>
      {/* Pilasters */}
      {[-1.35, 1.35].map((x) => (
        <mesh key={x} position={[x, 5.3, 1.45]}>
          <boxGeometry args={[0.32, 7.6, 0.2]} />
          <meshStandardMaterial color={stoneLight} roughness={0.8} />
        </mesh>
      ))}
      {/* Tall windows */}
      {[3.1, 5.6].map((y) => (
        <mesh key={y} position={[0, y, 1.53]}>
          <planeGeometry args={[0.72, 1.55]} />
          <meshBasicMaterial color="#7a5968" toneMapped={false} />
        </mesh>
      ))}
      {/* Clock stage */}
      <mesh position={[0, 10.1, 0]}>
        <boxGeometry args={[3.8, 2.9, 3.8]} />
        <meshStandardMaterial color={stoneLight} roughness={0.8} />
      </mesh>
      <mesh position={[0, 10.1, 1.93]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.02, 0.17, 8, 24]} />
        <meshStandardMaterial color={deep} roughness={0.6} />
      </mesh>
      <mesh position={[0, 10.1, 1.95]}>
        <circleGeometry args={[0.95, 28]} />
        <meshBasicMaterial color="#fff0d2" toneMapped={false} />
      </mesh>
      <mesh position={[0.14, 10.4, 1.97]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.08, 0.72, 0.03]} />
        <meshBasicMaterial color="#47323c" />
      </mesh>
      <mesh position={[0.3, 10.02, 1.97]} rotation={[0, 0, -1.85]}>
        <boxGeometry args={[0.07, 0.65, 0.03]} />
        <meshBasicMaterial color="#47323c" />
      </mesh>
      <mesh position={[0, 10.1, 1.98]}>
        <circleGeometry args={[0.1, 12]} />
        <meshBasicMaterial color="#47323c" />
      </mesh>
      {/* Cornice + cupola */}
      <mesh position={[0, 11.7, 0]}>
        <boxGeometry args={[4.3, 0.4, 4.3]} />
        <meshStandardMaterial color={deep} roughness={0.78} />
      </mesh>
      <MiniDome position={[0, 11.9, 0]} radius={1.6} drumHeight={1.4} color={stoneLight} trim={deep} />
      <mesh position={[0, 15.35, 0]}>
        <coneGeometry args={[0.18, 1.5, 8]} />
        <meshStandardMaterial color="#f2c268" roughness={0.3} metalness={0.5} />
      </mesh>
      <GlowSprite position={[0, 10.1, 2.4]} color="#ffe1a0" size={3.4} opacity={0.34} />
    </group>
  );
}

export function GatewayArch({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const stone = "#edc9ad";
  const stoneLight = "#f6dcc2";
  const deep = "#cf9c83";
  return (
    <group position={position} scale={scale}>
      {/* Piers */}
      {[-4.5, 4.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 4.6, 0]}>
            <boxGeometry args={[2.2, 9.2, 2.6]} />
            <meshStandardMaterial color={stone} roughness={0.82} />
          </mesh>
          <mesh position={[x, 0.35, 0]}>
            <boxGeometry args={[2.8, 0.7, 3.2]} />
            <meshStandardMaterial color={deep} roughness={0.85} />
          </mesh>
          <mesh position={[x, 9.35, 0]}>
            <boxGeometry args={[2.7, 0.5, 3.1]} />
            <meshStandardMaterial color={stoneLight} roughness={0.8} />
          </mesh>
          <MiniDome position={[x, 9.6, 0]} radius={0.95} drumHeight={1.2} color={stoneLight} trim={deep} />
        </group>
      ))}
      {/* Great arch */}
      <mesh position={[0, 9.2, 0]}>
        <torusGeometry args={[4.5, 0.72, 10, 30, Math.PI]} />
        <meshStandardMaterial color={stoneLight} roughness={0.8} />
      </mesh>
      {/* Inner arch shadow ring */}
      <mesh position={[0, 9.2, 0.68]}>
        <torusGeometry args={[3.95, 0.18, 8, 28, Math.PI]} />
        <meshStandardMaterial color={deep} roughness={0.7} />
      </mesh>
      {/* Keystone + finial */}
      <mesh position={[0, 14.3, 0.3]}>
        <boxGeometry args={[1.1, 1.2, 1.4]} />
        <meshStandardMaterial color={deep} roughness={0.75} />
      </mesh>
      <mesh position={[0, 15.4, 0]}>
        <coneGeometry args={[0.42, 1.2, 10]} />
        <meshStandardMaterial color="#f2c268" roughness={0.32} metalness={0.5} />
      </mesh>
      {/* Low side walls */}
      {[-8.2, 8.2].map((x) => (
        <mesh key={x} position={[x, 1.5, 0]}>
          <boxGeometry args={[5.4, 3.0, 1.8]} />
          <meshStandardMaterial color={stone} roughness={0.84} />
        </mesh>
      ))}
      <GlowSprite position={[0, 7.8, 1.4]} color="#ffd39a" size={7} opacity={0.18} />
    </group>
  );
}

/* ========================================================================== */
/*  Ferris wheel                                                              */
/* ========================================================================== */

export function FerrisWheel({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const wheel = useRef<THREE.Group>(null);
  const spokes = useMemo(() => Array.from({ length: 12 }).map((_, i) => (i / 12) * Math.PI * 2), []);
  const gondolas = useMemo(
    () => Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return [Math.cos(a) * 5.6, Math.sin(a) * 5.6] as [number, number];
    }),
    []
  );
  const colors = ["#ffb38a", "#ffd38a", "#b7a1e0", "#f08fae", "#92d7d4", "#ffc5a8"];
  useFrame((_, delta) => {
    if (!wheel.current) return;
    const { reducedMotion } = useCloneStore.getState();
    wheel.current.rotation.z += (reducedMotion ? 0.015 : 0.055) * Math.min(delta, 0.05);
  });
  return (
    <group position={position} scale={scale}>
      {/* Support legs */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 2.2, 3.5, 0]} rotation={[0, 0, side * -0.36]}>
          <cylinderGeometry args={[0.16, 0.22, 8.2, 8]} />
          <meshStandardMaterial color="#d9c2c8" roughness={0.5} metalness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[7, 0.4, 3]} />
        <meshStandardMaterial color="#b99eae" roughness={0.75} />
      </mesh>
      <group ref={wheel} position={[0, 7.0, 0]}>
        {[0, 0.55].map((z) => (
          <mesh key={z} position={[0, 0, z - 0.275]}>
            <torusGeometry args={[5.6, 0.13, 7, 46]} />
            <meshStandardMaterial color="#e3bfc8" roughness={0.4} metalness={0.35} emissive="#f5a9c0" emissiveIntensity={0.16} />
          </mesh>
        ))}
        <mesh>
          <torusGeometry args={[2.9, 0.08, 6, 32]} />
          <meshStandardMaterial color="#d3b6c8" roughness={0.45} metalness={0.3} />
        </mesh>
        {spokes.map((a) => (
          <mesh key={a} position={[Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0]} rotation={[0, 0, a + Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 5.6, 6]} />
            <meshStandardMaterial color="#e7cfda" roughness={0.42} metalness={0.3} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.7, 16]} />
          <meshStandardMaterial color="#f0d6c4" roughness={0.4} metalness={0.3} emissive="#ffbf8f" emissiveIntensity={0.5} />
        </mesh>
        {gondolas.map(([x, y], i) => (
          <group key={i} position={[x, y, 0.1]}>
            <mesh>
              <sphereGeometry args={[0.44, 10, 8]} />
              <meshStandardMaterial
                color={colors[i % colors.length]}
                roughness={0.5}
                emissive={colors[i % colors.length]}
                emissiveIntensity={0.35}
              />
            </mesh>
            <mesh position={[0, -0.45, 0]}>
              <boxGeometry args={[0.44, 0.24, 0.4]} />
              <meshStandardMaterial color="#7c627f" roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>
      <GlowSprite position={[0, 7.0, 0.6]} color="#ffc7a1" size={8} opacity={0.18} />
    </group>
  );
}

/* ========================================================================== */
/*  Metro viaduct with a moving train                                         */
/* ========================================================================== */

export function Metro({
  position,
  scale = 1,
  speed = 1
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
}) {
  const train = useRef<THREE.Group>(null);
  const cars = [0, 1, 2, 3].map((i) => -i * 6.9);
  useFrame((state, delta) => {
    if (!train.current) return;
    const { reducedMotion } = useCloneStore.getState();
    const t = state.clock.elapsedTime;
    if (reducedMotion) {
      train.current.position.x = -8 + Math.sin(t * 0.3) * 0.4;
    } else {
      train.current.position.x += delta * 9.5 * speed;
      if (train.current.position.x > 46) train.current.position.x = -64;
    }
  });
  return (
    <group position={position} scale={scale}>
      {/* Piers + deck */}
      {[-30, -14, 14, 30].map((x) => (
        <group key={x}>
          <mesh position={[x, 3.35, 0]}>
            <boxGeometry args={[1.15, 6.7, 1.35]} />
            <meshStandardMaterial color="#b9a8c9" roughness={0.72} />
          </mesh>
          <mesh position={[x, 0.3, 0]}>
            <boxGeometry args={[2.2, 0.6, 2.2]} />
            <meshStandardMaterial color="#8f82a8" roughness={0.78} />
          </mesh>
          <mesh position={[x, 5.2, 0]}>
            <boxGeometry args={[2.2, 0.35, 1.7]} />
            <meshStandardMaterial color="#a797bd" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 6.95, 0]}>
        <boxGeometry args={[82, 0.6, 2.15]} />
        <meshStandardMaterial color="#cbb8d8" roughness={0.62} metalness={0.1} />
      </mesh>
      <mesh position={[0, 7.3, 0]}>
        <boxGeometry args={[82, 0.12, 0.35]} />
        <meshStandardMaterial color="#8f7daa" roughness={0.5} />
      </mesh>
      {/* Light strip under the deck */}
      <mesh position={[0, 6.6, 0.95]}>
        <boxGeometry args={[80, 0.09, 0.08]} />
        <meshBasicMaterial color="#ffd3a1" toneMapped={false} />
      </mesh>

      <group ref={train} position={[-30, 8.15, 0]}>
        {cars.map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[6.3, 1.85, 1.75]} />
              <meshStandardMaterial color={idx === 0 ? "#8c7bd6" : "#7667c4"} roughness={0.42} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[6.34, 0.26, 1.78]} />
              <meshStandardMaterial color="#f1a4c4" roughness={0.45} emissive="#f18ab8" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.92, 0.89]}>
              <boxGeometry args={[5.3, 0.56, 0.06]} />
              <meshBasicMaterial color="#ffe2b6" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.92, -0.89]}>
              <boxGeometry args={[5.3, 0.56, 0.06]} />
              <meshBasicMaterial color="#ffd8a8" toneMapped={false} />
            </mesh>
            <mesh position={[0, 1.68, 0]}>
              <boxGeometry args={[5.7, 0.16, 1.4]} />
              <meshStandardMaterial color="#ded4ec" roughness={0.5} />
            </mesh>
            {idx === 0 ? (
              <mesh position={[3.2, 0.52, 0]}>
                <sphereGeometry args={[0.22, 12, 10]} />
                <meshBasicMaterial color="#fff4d8" toneMapped={false} />
              </mesh>
            ) : null}
          </group>
        ))}
      </group>
      <GlowSprite position={[0, 6.4, 0.8]} color="#ffc895" size={12} opacity={0.12} />
    </group>
  );
}

/* ========================================================================== */
/*  AI core orb + holographic boards                                          */
/* ========================================================================== */

export function DataOrb({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return [Math.cos(a) * 2.2, Math.sin(a * 2) * 0.55, Math.sin(a) * 2.2] as [number, number, number];
      }),
    []
  );
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { reducedMotion } = useCloneStore.getState();
    const mul = reducedMotion ? 0.15 : 1;
    if (group.current) {
      group.current.rotation.y += dt * 0.22 * mul;
      group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8) * 0.18 * mul;
    }
    if (ringA.current) ringA.current.rotation.z += dt * 0.45 * mul;
    if (ringB.current) ringB.current.rotation.x += dt * 0.35 * mul;
    if (ringC.current) ringC.current.rotation.y -= dt * 0.3 * mul;
  });
  return (
    <group ref={group} position={position}>
      <mesh>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial color="#ffe1f1" emissive="#ff8cce" emissiveIntensity={1.5} roughness={0.22} metalness={0.2} />
      </mesh>
      <mesh scale={1.26}>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshBasicMaterial color="#9fe8f5" wireframe transparent opacity={0.62} toneMapped={false} />
      </mesh>
      <mesh ref={ringA} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[2.0, 0.055, 8, 48]} />
        <meshStandardMaterial color="#9fe8f5" emissive="#6bd8ee" emissiveIntensity={1.4} roughness={0.25} />
      </mesh>
      <mesh ref={ringB} rotation={[0.3, 0.6, 0.2]}>
        <torusGeometry args={[2.5, 0.045, 8, 48]} />
        <meshStandardMaterial color="#ffb5d9" emissive="#ff8cc9" emissiveIntensity={1.3} roughness={0.3} />
      </mesh>
      <mesh ref={ringC} rotation={[0.9, 0.2, 0.5]}>
        <torusGeometry args={[3.0, 0.035, 8, 48]} />
        <meshStandardMaterial color="#ffd8a6" emissive="#ffbe7a" emissiveIntensity={1.1} roughness={0.3} />
      </mesh>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshBasicMaterial color={i % 2 === 0 ? "#b6f1fa" : "#ffd2e9"} toneMapped={false} />
        </mesh>
      ))}
      <GlowSprite position={[0, 0, 0]} color="#ffbde0" size={8.5} opacity={0.42} />
      <GlowSprite position={[0, 0, 0]} color="#9fe8f5" size={5.4} opacity={0.34} />
      {/* Light beam */}
      <mesh position={[0, -3.0, 0]}>
        <coneGeometry args={[0.8, 5.4, 18, 1, true]} />
        <meshBasicMaterial color="#ffc3e4" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

const labelCache = new Map<string, THREE.CanvasTexture>();

function makeHoloTexture(label: string, sub: string, accent: string) {
  const key = `${label}-${sub}-${accent}`;
  const cached = labelCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 288);
    ctx.fillStyle = "rgba(28, 22, 58, 0.72)";
    ctx.fillRect(0, 0, 512, 288);
    // scan lines
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let y = 0; y < 288; y += 8) ctx.fillRect(0, y, 512, 2);
    // border + corner ticks
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 268);
    ctx.fillStyle = accent;
    ctx.fillRect(10, 10, 72, 8);
    ctx.fillRect(430, 270, 72, 8);
    // top tiny meta text
    ctx.font = "600 18px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(255,255,255,0.66)";
    ctx.fillText("// GANESH BM", 34, 54);
    ctx.textAlign = "right";
    ctx.fillText(sub, 478, 54);
    ctx.textAlign = "left";
    // big label
    ctx.font = "700 84px 'Space Grotesk', sans-serif";
    ctx.fillStyle = "#fff4ea";
    ctx.shadowColor = accent;
    ctx.shadowBlur = 26;
    ctx.fillText(label, 34, 176);
    ctx.shadowBlur = 0;
    // underline + tiny bars
    ctx.fillStyle = accent;
    ctx.fillRect(34, 204, 190, 5);
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = i < 6 ? accent : "rgba(255,255,255,0.22)";
      ctx.fillRect(34 + i * 28, 234, 18, 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  labelCache.set(key, tex);
  return tex;
}

export function HoloBoard({
  position,
  rotation = [0, 0, 0],
  label,
  sub,
  accent = "#8fe7f2",
  scale = 1
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  sub: string;
  accent?: string;
  scale?: number;
}) {
  const tex = useMemo(() => makeHoloTexture(label, sub, accent), [label, sub, accent]);
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const { reducedMotion } = useCloneStore.getState();
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.9 + position[2]) * (reducedMotion ? 0.02 : 0.12);
  });
  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh>
        <planeGeometry args={[3.6, 2.02]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <GlowSprite position={[0, 0, -0.2]} color={accent} size={5} opacity={0.2} />
    </group>
  );
}

export function ProjectScreen({
  position,
  rotation = [0, 0, 0],
  title,
  category,
  index,
  accent,
  scale = 1
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  category: string;
  index: string;
  accent: string;
  scale?: number;
}) {
  const tex = useMemo(() => {
    const key = `project-${title}`;
    const cached = labelCache.get(key);
    if (cached) return cached;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 405;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 720, 405);
      grad.addColorStop(0, "#271c3b");
      grad.addColorStop(0.55, "#3d274d");
      grad.addColorStop(1, "#1d1938");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 405);
      // decorative lines
      ctx.strokeStyle = "rgba(255,255,255,0.11)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, 240 + i * 22);
        ctx.lineTo(720, 180 + i * 26);
        ctx.stroke();
      }
      // accent panel
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(44, 44, 8, 60);
      ctx.globalAlpha = 1;
      ctx.font = "600 22px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,244,234,0.72)";
      ctx.fillText(`${index} / FEATURED PROJECT`, 70, 68);
      ctx.font = "600 18px 'JetBrains Mono', monospace";
      ctx.fillStyle = accent;
      ctx.fillText(category.toUpperCase().slice(0, 44), 70, 98);
      // title wrapping
      ctx.font = "700 64px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "#fff4ea";
      const words = title.split(" ");
      let line = "";
      let y = 186;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 610 && line) {
          ctx.fillText(line, 48, y);
          line = word;
          y += 68;
        } else {
          line = test;
        }
      }
      ctx.fillText(line, 48, y);
      // footer bar
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(48, 342, 624, 2);
      ctx.font = "500 18px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,244,234,0.66)";
      ctx.fillText("OPEN CASE STUDY  ↗", 48, 378);
      ctx.textAlign = "right";
      ctx.fillText("GANESH BM", 672, 378);
      ctx.textAlign = "left";
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    labelCache.set(key, t);
    return t;
  }, [title, category, index, accent]);

  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const { reducedMotion } = useCloneStore.getState();
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7 + position[0]) * (reducedMotion ? 0.02 : 0.1);
  });

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh>
        <planeGeometry args={[5.6, 3.15]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Frame */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[5.78, 3.33, 0.08]} />
        <meshStandardMaterial color="#2b2144" roughness={0.4} metalness={0.3} emissive={accent} emissiveIntensity={0.14} />
      </mesh>
      <GlowSprite position={[0, 0, -0.6]} color={accent} size={7} opacity={0.16} />
    </group>
  );
}

/* ========================================================================== */
/*  Chamundi Hills silhouette                                                 */
/* ========================================================================== */

export function ChamundiHills({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[-58, 0, 0]} scale={[1.25, 0.46, 0.5]}>
        <sphereGeometry args={[30, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#3d3767" roughness={1} />
      </mesh>
      <mesh position={[46, 0, 6]} scale={[1.35, 0.55, 0.5]}>
        <sphereGeometry args={[30, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#463c74" roughness={1} />
      </mesh>
      <mesh position={[-12, 0, 0]} scale={[1.32, 0.73, 0.52]}>
        <sphereGeometry args={[34, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4e417f" roughness={1} />
      </mesh>
      {/* Chamundeshwari temple silhouette on the hill */}
      <group position={[-12, 24.2, 2]}>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[4.4, 3, 3.6]} />
          <meshStandardMaterial color="#d7a98c" roughness={0.8} />
        </mesh>
        {[-1.2, 1.2].map((x) => (
          <mesh key={x} position={[x, 4.5, 0]}>
            <boxGeometry args={[1.1, 3.2, 1.1]} />
            <meshStandardMaterial color="#e0b598" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 4.0, 0]}>
          <boxGeometry args={[3.2, 2.4, 3]} />
          <meshStandardMaterial color="#e6bea0" roughness={0.8} />
        </mesh>
        <MiniDome position={[0, 5.2, 0]} radius={1.3} drumHeight={1.2} color="#e8c4a4" trim="#c59071" />
        <mesh position={[0, 9.4, 0]}>
          <coneGeometry args={[0.2, 1.8, 8]} />
          <meshStandardMaterial color="#f2c268" roughness={0.3} metalness={0.5} emissive="#ffb347" emissiveIntensity={0.4} />
        </mesh>
        {[-17, -6, 8, 18].map((x, i) => (
          <GlowSprite key={i} position={[x, -20 + (i % 2) * 4, 6]} color="#ffbf7a" size={2.2} opacity={0.36} />
        ))}
      </group>
    </group>
  );
}

/* ========================================================================== */
/*  Balustrades                                                               */
/* ========================================================================== */

export function CurvedBalustrade() {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let x = -22; x <= 22; x += 0.8) {
      pts.push(new THREE.Vector3(x, 1.20, 8.2 + 0.012 * x * x));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.115, 8, false);
  }, []);
  const lowerGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let x = -22; x <= 22; x += 0.8) {
      pts.push(new THREE.Vector3(x, 0.3, 8.2 + 0.012 * x * x));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, 0.1, 8, false);
  }, []);
  const balusters = useMemo(() => {
    const list: { x: number; z: number; rot: number }[] = [];
    for (let x = -21.6; x <= 21.6; x += 0.62) {
      const z = 8.2 + 0.012 * x * x;
      const slope = 0.024 * x;
      list.push({ x, z, rot: -Math.atan(slope) });
    }
    return list;
  }, []);
  const caps = useMemo(() => {
    const list: { x: number; z: number; rot: number }[] = [];
    for (let x = -22; x <= 22; x += 4) {
      const z = 8.2 + 0.012 * x * x;
      list.push({ x, z, rot: -Math.atan(0.024 * x) });
    }
    return list;
  }, []);
  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#f5e1d6" roughness={0.74} />
      </mesh>
      <mesh geometry={lowerGeometry}>
        <meshStandardMaterial color="#e8cdc4" roughness={0.8} />
      </mesh>
      {balusters.map((b, i) => (
        <mesh key={i} position={[b.x, 0.74, b.z]} rotation={[0, 0, b.rot]}>
          <cylinderGeometry args={[0.085, 0.12, 0.82, 7]} />
          <meshStandardMaterial color="#f2dacf" roughness={0.8} />
        </mesh>
      ))}
      {caps.map((c, i) => (
        <mesh key={`cap-${i}`} position={[c.x, 1.34, c.z]} rotation={[0, 0, c.rot]}>
          <boxGeometry args={[0.42, 0.14, 0.42]} />
          <meshStandardMaterial color="#f7e6dc" roughness={0.74} />
        </mesh>
      ))}
      {[-22, 22].map((x) => (
        <mesh key={`post-${x}`} position={[x, 0.85, 8.2 + 0.012 * x * x]}>
          <boxGeometry args={[0.75, 1.7, 0.75]} />
          <meshStandardMaterial color="#f0d8cc" roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

export function StraightBalustrade({
  position,
  width = 36,
  height = 1.15,
  color = "#ead4cc"
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  color?: string;
}) {
  const count = Math.floor(width / 0.75);
  const start = -width / 2 + (width - (count - 1) * 0.75) / 2;
  return (
    <group position={position}>
      <mesh position={[0, height, 0]}>
        <boxGeometry args={[width, 0.12, 0.2]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[width, 0.28, 0.28]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} position={[start + i * 0.75, height * 0.56, 0]}>
          <cylinderGeometry args={[0.075, 0.1, height * 0.72, 6]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      ))}
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, height * 0.6, 0]}>
          <boxGeometry args={[0.62, height * 1.2, 0.62]} />
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Home river bridge (left midground)                                        */
/* ========================================================================== */

export function RiverBridge() {
  const piers = [-24, -17, -10, -3, 4];
  const arches = [-20.5, -13.5, -6.5, 0.5];
  return (
    <group position={[-16, 0, 0]}>
      <mesh position={[0, 3.15, -10]}>
        <boxGeometry args={[4.4, 0.5, 39]} />
        <meshStandardMaterial color="#ead0c4" roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.56, -10]}>
        <boxGeometry args={[4.0, 0.28, 38.4]} />
        <meshStandardMaterial color="#f5dfd2" roughness={0.8} />
      </mesh>
      {piers.map((z) => (
        <mesh key={z} position={[0, 1.25, z]}>
          <boxGeometry args={[4.7, 3.4, 1.1]} />
          <meshStandardMaterial color="#d8b7ad" roughness={0.85} />
        </mesh>
      ))}
      {arches.map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[3.1, 0.34, 8, 22, Math.PI]} />
          <meshStandardMaterial color="#e4c5bb" roughness={0.84} />
        </mesh>
      ))}
      {/* Parapet posts + lamps */}
      {[-26, -16, -6, 4].map((z) => (
        <group key={`bp-${z}`}>
          {[-2.1, 2.1].map((x) => (
            <mesh key={x} position={[x, 4.2, z]}>
              <boxGeometry args={[0.3, 1.2, 0.3]} />
              <meshStandardMaterial color="#f3d9cd" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {[-22, -8, 2].map((z) => (
        <group key={`bl-${z}`} position={[2.1, 3.6, z]}>
          <Lamp position={[0, 0, 0]} scale={0.62} />
        </group>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Palace forecourt admission: same palace reused for background silhouettes  */
/* ========================================================================== */

export function DistantPalace({ position, scale = 0.85 }: { position: [number, number, number]; scale?: number }) {
  return <MysorePalace position={position} scale={scale} />;
}

/* ========================================================================== */
/*  String lights on the rooftop                                              */
/* ========================================================================== */

export function StringLights({
  from,
  to,
  sag = 0.9,
  bulbs = 15
}: {
  from: [number, number, number];
  to: [number, number, number];
  sag?: number;
  bulbs?: number;
}) {
  const curve = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i += 1) {
      const t = i / 16;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      pts.push(p);
    }
    return new THREE.CatmullRomCurve3(pts);
  }, [from, to, sag]);
  const wire = useMemo(() => new THREE.TubeGeometry(curve, 24, 0.022, 5, false), [curve]);
  const points = useMemo(() => curve.getSpacedPoints(bulbs), [curve, bulbs]);
  return (
    <group>
      <mesh geometry={wire}>
        <meshBasicMaterial color="#2a2034" />
      </mesh>
      {points.map((p, i) => (
        <group key={i} position={[p.x, p.y - 0.12, p.z]}>
          <mesh>
            <sphereGeometry args={[0.095, 8, 6]} />
            <meshBasicMaterial color="#ffe2ab" toneMapped={false} />
          </mesh>
          <GlowSprite position={[0, 0, 0]} color="#ffca85" size={0.95} opacity={0.6} />
        </group>
      ))}
    </group>
  );
}

/* ========================================================================== */
/*  Utility: low garden hedges + flower patches                               */
/* ========================================================================== */

export function Hedge({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={[position[0], position[1] + size[1] / 2, position[2]]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#4f8069" roughness={0.92} />
    </mesh>
  );
}

const FLOWER_COLORS = ["#ff9eb5", "#ffc47e", "#f7e6a2", "#f08b9d", "#e3b3f0", "#ffb7a1"];

export function FlowerPatch({
  center,
  radiusX,
  radiusZ,
  count = 26,
  seed = 1
}: {
  center: [number, number, number];
  radiusX: number;
  radiusZ: number;
  count?: number;
  seed?: number;
}) {
  const flowers = useMemo(() => {
    let s = seed;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    return Array.from({ length: count }).map(() => {
      const x = center[0] + (rand() * 2 - 1) * radiusX;
      const z = center[2] + (rand() * 2 - 1) * radiusZ;
      return {
        x,
        z,
        color: FLOWER_COLORS[Math.floor(rand() * FLOWER_COLORS.length)],
        height: 0.16 + rand() * 0.24,
        scale: 0.11 + rand() * 0.12
      };
    });
  }, [center, radiusX, radiusZ, count, seed]);

  return (
    <group>
      {flowers.map((f, i) => (
        <group key={i} position={[f.x, center[1] + f.height, f.z]}>
          <mesh>
            <sphereGeometry args={[f.scale, 6, 5]} />
            <meshStandardMaterial color={f.color} roughness={0.7} emissive={f.color} emissiveIntensity={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* Re-export helpers used by zones */
export { Lamp, Tree, Tower, GlowSprite, MiniDome };
export type { RefObject };
