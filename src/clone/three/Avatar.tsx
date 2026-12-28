import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { STOPS } from "../data";
import { useCloneStore } from "../store";

const SKIN = "#d69a73";
const SKIN_DARK = "#c88b66";
const HAIR = "#2c2026";
const JACKET = "#4b4870";
const JACKET_DARK = "#3f3c61";
const SHIRT = "#f0e4d2";
const TROUSERS = "#323a5b";
const SHOE = "#2c2531";
const BAG = "#b97850";

function Arm({ side, swingRef }: { side: 1 | -1; swingRef: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={swingRef} position={[side * 0.29, 1.44, 0]}>
      <mesh position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.08, 0.3, 4, 10]} />
        <meshStandardMaterial color={side === 1 ? JACKET : JACKET_DARK} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <capsuleGeometry args={[0.068, 0.18, 4, 10]} />
        <meshStandardMaterial color={JACKET_DARK} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.68, 0]}>
        <sphereGeometry args={[0.085, 12, 10]} />
        <meshStandardMaterial color={SKIN_DARK} roughness={0.8} />
      </mesh>
    </group>
  );
}

function Leg({ side, swingRef }: { side: 1 | -1; swingRef: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={swingRef} position={[side * 0.14, 0.94, 0]}>
      <mesh position={[0, -0.26, 0]}>
        <capsuleGeometry args={[0.105, 0.42, 4, 10]} />
        <meshStandardMaterial color={side === 1 ? TROUSERS : "#2c3352"} roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.67, 0]}>
        <capsuleGeometry args={[0.085, 0.2, 4, 10]} />
        <meshStandardMaterial color={side === 1 ? TROUSERS : "#2c3352"} roughness={0.8} />
      </mesh>
      <RoundedBox args={[0.2, 0.14, 0.36]} radius={0.055} smoothness={3} position={[0, -0.85, 0.07]}>
        <meshStandardMaterial color={SHOE} roughness={0.75} />
      </RoundedBox>
    </group>
  );
}

/**
 * Stylised third-person explorer. Built from primitives as a procedural fallback
 * (a Blender-authored GLB can replace this component without touching the scene).
 */
export default function Avatar() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const currentPos = useRef(new THREE.Vector3(...STOPS[0].avatar));
  const currentYaw = useRef(Math.PI);

  const tmp = useMemo(
    () => ({
      target: new THREE.Vector3(),
      delta: new THREE.Vector3()
    }),
    []
  );

  useFrame((state, delta) => {
    const group = root.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const { progress, travel, reducedMotion, phase: appPhase } = useCloneStore.getState();
    if (appPhase !== "world") {
      group.visible = false;
      return;
    }

    const clamped = Math.max(0, Math.min(STOPS.length - 1, progress));
    const i = Math.min(STOPS.length - 2, Math.floor(clamped));
    const t = clamped - i;
    const a = STOPS[i].avatar;
    const b = STOPS[i + 1].avatar;
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const distance = Math.hypot(dx, dz);

    const traveling = Boolean(travel);
    const hiddenInFlight = traveling && distance > 24 && t > 0.2 && t < 0.8;
    group.visible = !hiddenInFlight;

    tmp.target.set(a[0] + dx * t, Math.sin(state.clock.elapsedTime * 1.6) * 0.012 + (traveling && !hiddenInFlight ? Math.abs(Math.sin(phase.current)) * 0.035 : 0), a[2] + dz * t);
    const smooth = reducedMotion ? 1 : 1 - Math.exp(-dt * 9);
    currentPos.current.lerp(tmp.target, traveling ? 1 : smooth);

    let targetYaw = STOPS[Math.min(STOPS.length - 1, t > 0.5 ? i + 1 : i)].avatarFacing;
    if (traveling && !hiddenInFlight && distance > 0.01) {
      targetYaw = Math.atan2(dx, dz);
    }
    if (t >= 1) targetYaw = STOPS[STOPS.length - 1].avatarFacing;
    if (!traveling) {
      const nearest = STOPS[Math.round(clamped)];
      targetYaw = nearest.avatarFacing;
    }

    // Shortest-arc yaw interpolation.
    let diff = targetYaw - currentYaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentYaw.current += diff * (reducedMotion ? 1 : 1 - Math.exp(-dt * 7));

    group.position.set(currentPos.current.x, currentPos.current.y, currentPos.current.z);
    group.rotation.y = currentYaw.current;

    const moving = traveling && !hiddenInFlight;
    if (moving) {
      phase.current += dt * 10.5;
      const swing = reducedMotion ? 0 : Math.sin(phase.current) * 0.62;
      if (leftLeg.current) leftLeg.current.rotation.x = swing;
      if (rightLeg.current) rightLeg.current.rotation.x = -swing;
      if (leftArm.current) leftArm.current.rotation.x = -swing * 0.75;
      if (rightArm.current) rightArm.current.rotation.x = swing * 0.75;
    } else {
      const settle = reducedMotion ? 1 : 1 - Math.exp(-dt * 8);
      if (leftLeg.current) leftLeg.current.rotation.x += (0 - leftLeg.current.rotation.x) * settle;
      if (rightLeg.current) rightLeg.current.rotation.x += (0 - rightLeg.current.rotation.x) * settle;
      if (leftArm.current) leftArm.current.rotation.x += (0 - leftArm.current.rotation.x) * settle;
      if (rightArm.current) {
        // At the home overlook, rest the right hand on the balustrade.
        const rest = Math.round(clamped) === 0 && t < 0.3 ? -0.72 : 0;
        rightArm.current.rotation.x += (rest - rightArm.current.rotation.x) * settle;
      }
      if (body.current) {
        body.current.position.y = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.5) * 0.008;
      }
    }
  });

  return (
    <group ref={root} position={STOPS[0].avatar} rotation={[0, Math.PI, 0]}>
      <group ref={body}>
        {/* Legs */}
        <Leg side={-1} swingRef={leftLeg} />
        <Leg side={1} swingRef={rightLeg} />

        {/* Torso */}
        <mesh position={[0, 1.23, 0]} scale={[1, 1, 0.7]}>
          <capsuleGeometry args={[0.27, 0.36, 5, 14]} />
          <meshStandardMaterial color={JACKET} roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.24, 0.185]} scale={[0.62, 1, 0.32]}>
          <capsuleGeometry args={[0.25, 0.34, 5, 12]} />
          <meshStandardMaterial color={SHIRT} roughness={0.85} />
        </mesh>
        {/* Collar */}
        <mesh position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.125, 0.04, 8, 18]} />
          <meshStandardMaterial color={SHIRT} roughness={0.85} />
        </mesh>

        {/* Backpack */}
        <RoundedBox args={[0.4, 0.5, 0.2]} radius={0.1} smoothness={4} position={[0, 1.26, -0.23]}>
          <meshStandardMaterial color={BAG} roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.26, 0.18, 0.1]} radius={0.05} smoothness={3} position={[0, 1.13, -0.35]}>
          <meshStandardMaterial color="#9d6545" roughness={0.78} />
        </RoundedBox>
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} position={[x, 1.3, 0.2]} rotation={[0, 0, x > 0 ? -0.1 : 0.1]}>
            <boxGeometry args={[0.05, 0.48, 0.04]} />
            <meshStandardMaterial color="#7d5039" roughness={0.8} />
          </mesh>
        ))}

        {/* Neck + head */}
        <mesh position={[0, 1.53, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.12, 12]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.71, 0]}>
          <sphereGeometry args={[0.17, 22, 18]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 1.77, -0.03]} scale={[1.05, 0.85, 1.04]}>
          <sphereGeometry args={[0.18, 20, 16]} />
          <meshStandardMaterial color={HAIR} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.66, -0.11]} scale={[0.95, 0.8, 0.6]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshStandardMaterial color={HAIR} roughness={0.85} />
        </mesh>
        {/* Ears */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.165, 1.7, 0]} scale={[0.45, 0.9, 0.7]}>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshStandardMaterial color={SKIN_DARK} roughness={0.82} />
          </mesh>
        ))}

        {/* Arms */}
        <Arm side={-1} swingRef={leftArm} />
        <Arm side={1} swingRef={rightArm} />
      </group>
    </group>
  );
}
