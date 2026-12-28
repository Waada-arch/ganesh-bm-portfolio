import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

type LimbProps = {
  from: [number, number, number];
  to: [number, number, number];
  radius: number;
  color: string;
  roughness?: number;
};

type Vector3Tuple = [number, number, number];

export function Limb({ from, to, radius, color, roughness = 0.72 }: LimbProps) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: mid, quaternion: quat, length: len };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <capsuleGeometry args={[radius, Math.max(0.01, length - radius * 1.8), 5, 12]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.02} />
    </mesh>
  );
}

function Wheel({ position, spinning, wheelRef }: { position: Vector3Tuple; spinning: boolean; wheelRef?: RefObject<THREE.Group | null> }) {
  return (
    <group position={position}>
      <group ref={wheelRef}>
        <mesh>
          <torusGeometry args={[0.36, 0.115, 12, 30]} />
          <meshStandardMaterial color="#2d2832" roughness={0.82} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.2, 22]} />
          <meshStandardMaterial color="#f3e8d3" roughness={0.5} metalness={0.15} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.11, 20]} />
          <meshStandardMaterial color="#8f7586" roughness={0.4} metalness={0.4} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI]}>
            <boxGeometry args={[0.055, 0.44, 0.04]} />
            <meshStandardMaterial color="#8f7586" roughness={0.4} metalness={0.3} />
          </mesh>
        ))}
      </group>
      {!spinning ? null : null}
    </group>
  );
}

export function ScooterModel({ rider = false, animate = false }: { rider?: boolean; animate?: boolean }) {
  const wheelRear = useRef<THREE.Group>(null);
  const wheelFront = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!animate) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (wheelRear.current) wheelRear.current.rotation.z -= dt * 8.2;
    if (wheelFront.current) wheelFront.current.rotation.z -= dt * 8.2;
    if (body.current) {
      body.current.position.y = Math.sin(t * 7.2) * 0.022;
      body.current.rotation.z = Math.sin(t * 3.4) * 0.006;
    }
  });

  return (
    <group ref={body}>
      {/* Wheels */}
      <Wheel position={[-1.38, 0.52, 0]} spinning={animate} wheelRef={wheelRear} />
      <Wheel position={[1.38, 0.52, 0]} spinning={animate} wheelRef={wheelFront} />

      {/* Fenders */}
      <mesh position={[-1.38, 0.52, 0.08]} rotation={[0, 0, 0.1]}>
        <torusGeometry args={[0.55, 0.095, 8, 26, Math.PI * 1.02]} />
        <meshStandardMaterial color="#ead68f" roughness={0.5} />
      </mesh>
      <mesh position={[1.38, 0.52, 0.08]} rotation={[0, 0, 0.35]}>
        <torusGeometry args={[0.52, 0.085, 8, 24, Math.PI * 0.78]} />
        <meshStandardMaterial color="#e6c97c" roughness={0.5} />
      </mesh>

      {/* Floorboard */}
      <RoundedBox args={[1.72, 0.13, 0.62]} radius={0.055} smoothness={3} position={[0.26, 0.7, 0]}>
        <meshStandardMaterial color="#5d4657" roughness={0.65} />
      </RoundedBox>
      <RoundedBox args={[1.6, 0.04, 0.5]} radius={0.02} smoothness={2} position={[0.26, 0.775, 0]}>
        <meshStandardMaterial color="#8f7586" roughness={0.6} />
      </RoundedBox>

      {/* Rear body panels */}
      <RoundedBox args={[1.34, 0.82, 0.62]} radius={0.26} smoothness={4} position={[-0.84, 1.1, 0]}>
        <meshStandardMaterial color="#e8d58e" roughness={0.45} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[0.84, 0.5, 0.66]} radius={0.2} smoothness={4} position={[-0.92, 1.16, 0.02]}>
        <meshStandardMaterial color="#f0e1a8" roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.52, 0.08, 0.68]} radius={0.03} smoothness={2} position={[-0.72, 0.96, 0.02]}>
        <meshStandardMaterial color="#7c6476" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.08, 0.2, 0.18]} radius={0.03} smoothness={2} position={[-1.51, 1.12, 0]}>
        <meshStandardMaterial color="#ff8f7a" emissive="#ff6b5a" emissiveIntensity={0.8} roughness={0.35} />
      </RoundedBox>

      {/* Seat */}
      <RoundedBox args={[1.28, 0.26, 0.52]} radius={0.12} smoothness={4} position={[-0.66, 1.62, 0]}>
        <meshStandardMaterial color="#6b4433" roughness={0.78} />
      </RoundedBox>
      <RoundedBox args={[0.32, 0.12, 0.46]} radius={0.05} smoothness={3} position={[-0.18, 1.71, 0]}>
        <meshStandardMaterial color="#7c513c" roughness={0.78} />
      </RoundedBox>

      {/* Chrome grab rail + exhaust */}
      <mesh position={[-1.3, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.72, 10]} />
        <meshStandardMaterial color="#d9d3dc" roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh position={[-0.8, 0.5, 0.26]} rotation={[0, 0, Math.PI / 2 - 0.08]}>
        <cylinderGeometry args={[0.1, 0.12, 0.85, 12]} />
        <meshStandardMaterial color="#8b7e8c" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[-1.22, 0.52, 0.26]} rotation={[0, 0, Math.PI / 2 - 0.08]}>
        <cylinderGeometry args={[0.055, 0.065, 0.26, 10]} />
        <meshStandardMaterial color="#d6cfd8" roughness={0.25} metalness={0.8} />
      </mesh>

      {/* Front leg shield */}
      <RoundedBox args={[0.38, 1.28, 0.68]} radius={0.17} smoothness={4} position={[1.07, 1.26, 0]} rotation={[0, 0, -0.15]}>
        <meshStandardMaterial color="#e4c674" roughness={0.45} metalness={0.04} />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.86, 0.54]} radius={0.1} smoothness={3} position={[1.01, 1.22, 0.08]} rotation={[0, 0, -0.15]}>
        <meshStandardMaterial color="#f0daa0" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.18, 0.36]} radius={0.07} smoothness={3} position={[1.18, 1.92, 0]} rotation={[0, 0, 0.08]}>
        <meshStandardMaterial color="#e4c674" roughness={0.45} />
      </RoundedBox>

      {/* Steering column + handlebars */}
      <Limb from={[1.18, 1.95, 0]} to={[1.4, 0.55, 0]} radius={0.065} color="#cfc7d4" roughness={0.3} />
      <mesh position={[1.13, 2.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.82, 10]} />
        <meshStandardMaterial color="#433745" roughness={0.5} />
      </mesh>
      {[-0.38, 0.38].map((z) => (
        <mesh key={z} position={[1.13, 2.05, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.2, 10]} />
          <meshStandardMaterial color="#2e2831" roughness={0.85} />
        </mesh>
      ))}

      {/* Headlight */}
      <mesh position={[1.47, 1.98, 0]}>
        <sphereGeometry args={[0.27, 18, 14]} />
        <meshStandardMaterial color="#fff0c8" emissive="#ffd18f" emissiveIntensity={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[1.35, 1.98, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.27, 0.055, 8, 22]} />
        <meshStandardMaterial color="#d9d3dc" roughness={0.25} metalness={0.75} />
      </mesh>

      {/* Mirror */}
      <Limb from={[1.14, 2.08, 0.32]} to={[1.06, 2.62, 0.35]} radius={0.028} color="#bfb7c4" roughness={0.3} />
      <mesh position={[1.04, 2.72, 0.35]} rotation={[0, 0, 0.15]} scale={[1, 1.25, 1]}>
        <sphereGeometry args={[0.15, 14, 12]} />
        <meshStandardMaterial color="#c7bfce" roughness={0.2} metalness={0.75} />
      </mesh>

      {/* Small kickstand detail */}
      <mesh position={[-0.25, 0.36, 0.22]} rotation={[0.25, 0, -0.55]}>
        <cylinderGeometry args={[0.035, 0.035, 0.6, 8]} />
        <meshStandardMaterial color="#4a3f50" roughness={0.5} metalness={0.4} />
      </mesh>

      {rider ? <Rider /> : null}
    </group>
  );
}

function Rider() {
  const jacket = "#55507b";
  const jacketDark = "#474269";
  const trousers = "#3d4566";
  const skin = "#e0a37c";
  const shoe = "#312a36";

  return (
    <group>
      {/* Far leg / arm (slightly darker for depth) */}
      <Limb from={[-0.48, 1.86, -0.21]} to={[0.18, 1.68, -0.25]} radius={0.165} color={jacketDark} />
      <Limb from={[0.18, 1.68, -0.25]} to={[0.32, 1.15, -0.25]} radius={0.145} color={jacketDark} />
      <RoundedBox args={[0.52, 0.2, 0.28]} radius={0.08} smoothness={3} position={[0.56, 1.04, -0.25]} rotation={[0, 0, 0.06]}>
        <meshStandardMaterial color={shoe} roughness={0.75} />
      </RoundedBox>

      {/* Near leg */}
      <Limb from={[-0.46, 1.88, 0.22]} to={[0.2, 1.68, 0.27]} radius={0.175} color={trousers} />
      <Limb from={[0.2, 1.68, 0.27]} to={[0.34, 1.12, 0.27]} radius={0.15} color={trousers} />
      <RoundedBox args={[0.56, 0.22, 0.3]} radius={0.085} smoothness={3} position={[0.58, 1.02, 0.27]} rotation={[0, 0, 0.07]}>
        <meshStandardMaterial color={shoe} roughness={0.75} />
      </RoundedBox>

      {/* Backpack */}
      <RoundedBox args={[0.56, 0.8, 0.4]} radius={0.16} smoothness={4} position={[-0.44, 2.58, 0.24]} rotation={[0, 0, 0.24]}>
        <meshStandardMaterial color="#b87850" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.36, 0.26, 0.16]} radius={0.07} smoothness={3} position={[-0.52, 2.32, 0.43]} rotation={[0, 0, 0.24]}>
        <meshStandardMaterial color="#9f6745" roughness={0.72} />
      </RoundedBox>
      <mesh position={[-0.14, 2.62, 0.42]} rotation={[0, 0, -0.75]}>
        <boxGeometry args={[0.06, 0.72, 0.05]} />
        <meshStandardMaterial color="#6f4a36" roughness={0.75} />
      </mesh>

      {/* Torso */}
      <Limb from={[-0.46, 1.98, 0]} to={[0.04, 2.76, 0]} radius={0.34} color={jacket} />
      {/* Collar / scarf detail */}
      <mesh position={[0.12, 2.9, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.17, 0.22, 0.18, 14]} />
        <meshStandardMaterial color="#e9dcc5" roughness={0.8} />
      </mesh>

      {/* Neck + head */}
      <Limb from={[0.12, 2.88, 0]} to={[0.24, 3.08, 0]} radius={0.11} color={skin} roughness={0.82} />
      <mesh position={[0.26, 3.24, 0]}>
        <sphereGeometry args={[0.31, 22, 18]} />
        <meshStandardMaterial color={skin} roughness={0.78} />
      </mesh>
      {/* Hair */}
      <mesh position={[0.2, 3.43, -0.02]} scale={[1.05, 0.78, 1.06]}>
        <sphereGeometry args={[0.325, 20, 16]} />
        <meshStandardMaterial color="#33252b" roughness={0.82} />
      </mesh>
      <mesh position={[0.04, 3.24, -0.08]} scale={[0.7, 0.92, 0.96]}>
        <sphereGeometry args={[0.25, 16, 14]} />
        <meshStandardMaterial color="#33252b" roughness={0.85} />
      </mesh>
      {/* Ear */}
      <mesh position={[0.16, 3.22, 0.29]} scale={[0.75, 1, 0.45]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial color="#d18e68" roughness={0.8} />
      </mesh>
      {/* Glasses */}
      <RoundedBox args={[0.06, 0.12, 0.36]} radius={0.025} smoothness={2} position={[0.52, 3.26, 0.17]} rotation={[0, 0, -0.08]}>
        <meshStandardMaterial color="#2e2630" roughness={0.35} metalness={0.3} />
      </RoundedBox>
      {/* Nose */}
      <mesh position={[0.55, 3.17, 0.1]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color="#d99a74" roughness={0.8} />
      </mesh>

      {/* Near arm reaching to the grip */}
      <Limb from={[0.03, 2.72, 0.26]} to={[0.52, 2.36, 0.32]} radius={0.135} color={jacket} />
      <Limb from={[0.52, 2.36, 0.32]} to={[1.03, 2.07, 0.36]} radius={0.115} color={jacket} />
      <mesh position={[1.07, 2.05, 0.37]}>
        <sphereGeometry args={[0.13, 14, 12]} />
        <meshStandardMaterial color={skin} roughness={0.8} />
      </mesh>
      {/* Far arm */}
      <Limb from={[0.0, 2.7, -0.22]} to={[0.48, 2.34, -0.27]} radius={0.13} color={jacketDark} />
      <Limb from={[0.48, 2.34, -0.27]} to={[1.0, 2.05, -0.34]} radius={0.11} color={jacketDark} />
      <mesh position={[1.05, 2.03, -0.35]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshStandardMaterial color={skin} roughness={0.8} />
      </mesh>
    </group>
  );
}

export default function ScooterRider({ animate = true }: { animate?: boolean }) {
  return <ScooterModel rider animate={animate} />;
}
