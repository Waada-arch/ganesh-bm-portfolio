import { Component, Suspense, useMemo } from "react";
import type { ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ScooterModel } from "./Scooter";

/**
 * Loads the original Blender-built scooter (scripts/blender/build-scooter.py).
 * Falls back to the procedural scooter if the GLB is missing or fails to load.
 */
export const SCOOTER_GLB_URL = "/clone/models/scooter.glb";

class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("Scooter GLB failed, using procedural fallback", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedScooter() {
  const { scene } = useGLTF(SCOOTER_GLB_URL);
  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const material of materials) {
          if (material && material.name?.startsWith("Scooter") && "envMapIntensity" in material) {
            (material as THREE.MeshStandardMaterial).envMapIntensity = 0.8;
          }
        }
      }
    });
    return copy;
  }, [scene]);
  return <primitive object={model} />;
}

export default function ScooterGLB({ parked = true }: { parked?: boolean }) {
  const fallback = <ScooterModel animate={!parked} />;
  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedScooter />
      </Suspense>
    </ModelErrorBoundary>
  );
}

useGLTF.preload(SCOOTER_GLB_URL);
