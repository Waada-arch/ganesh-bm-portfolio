import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCloneStore } from "../store";

const BIRD_COUNT = 9;

/**
 * Original sky life: a small flock of V-shaped birds drifting across the golden-hour
 * dome with flapping wings. Built from line segments so it stays cheap on any device.
 */
export default function SkyLife() {
  const flock = useRef<THREE.Group>(null);

  const birds = useMemo(() => {
    const list: THREE.LineSegments[] = [];
    for (let i = 0; i < BIRD_COUNT; i++) {
      const size = 0.55 + (i % 3) * 0.18;
      const wing = 0.95 * size;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          [0, 0, 0, -wing, 0.32 * size, -0.08 * size, 0, 0, 0, wing, 0.32 * size, -0.08 * size],
          3
        )
      );
      const material = new THREE.LineBasicMaterial({
        color: "#3d2b46",
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      });
      const bird = new THREE.LineSegments(geometry, material);
      const row = Math.ceil(i / 2);
      const side = i % 2 === 0 ? 1 : -1;
      bird.position.set(side * row * 1.45 + row * 0.18, row * 0.42 + (i % 3) * 0.16, -row * 0.85 + (i % 3) * 0.3);
      list.push(bird);
    }
    return list;
  }, []);

  useEffect(
    () => () => {
      for (const bird of birds) {
        bird.geometry.dispose();
        (bird.material as THREE.Material).dispose();
      }
    },
    [birds]
  );

  useFrame((state) => {
    const group = flock.current;
    if (!group) return;
    const reduced = useCloneStore.getState().reducedMotion;
    const t = state.clock.elapsedTime * (reduced ? 0.15 : 1);
    group.position.set(
      Math.sin(t * 0.055 + 0.6) * 46 - 6,
      26 + Math.sin(t * 0.23) * 1.6,
      -78 + Math.cos(t * 0.045 + 0.6) * 16
    );
    group.rotation.y = -Math.cos(t * 0.055 + 0.6) * 0.35;
    for (let i = 0; i < birds.length; i++) {
      birds[i].scale.y = 0.62 + Math.sin(t * 6.2 + i * 1.7) * 0.32;
    }
  });

  return (
    <group ref={flock} position={[-8, 26, -80]}>
      {birds.map((bird, i) => (
        <primitive key={i} object={bird} />
      ))}
    </group>
  );
}
