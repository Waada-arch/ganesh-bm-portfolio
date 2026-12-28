import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { STOPS } from "../data";
import { useCloneStore } from "../store";
import Sky from "./Sky";
import SkyLife from "./SkyLife";
import Water from "./Water";
import CameraRig from "./CameraRig";
import WorldScene from "./Zones";
import Avatar from "./Avatar";

export type WorldProps = {
  onContextLost?: () => void;
};

export default function World({ onContextLost }: WorldProps) {
  const quality = useCloneStore((s) => s.quality);
  const dpr: [number, number] | number = quality === "high" ? [1, 1.75] : quality === "medium" ? [1, 1.35] : [0.8, 1];

  return (
    <div className="clone-world" data-quality={quality}>
      <Canvas
        dpr={dpr}
        gl={{
          antialias: quality !== "low",
          powerPreference: "high-performance",
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06
        }}
        camera={{ fov: 46, near: 0.1, far: 900, position: STOPS[0].cam }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const canvas = gl.domElement;
          const listener = (event: Event) => {
            event.preventDefault();
            onContextLost?.();
          };
          canvas.addEventListener("webglcontextlost", listener, false);
        }}
      >
        <color attach="background" args={["#edaab0"]} />

        <CameraRig />

        {/* Golden-hour key light + lavender fill */}
        <hemisphereLight args={["#ffd7bd", "#6d5e99", 0.95]} />
        <ambientLight intensity={0.34} color="#ffe2d0" />
        <directionalLight position={[-28, 30, 14]} intensity={2.15} color="#ffc98a" />
        <directionalLight position={[24, 16, -40]} intensity={0.55} color="#9ba8ff" />
        <directionalLight position={[-6, 10, -310]} intensity={0.7} color="#ffb27d" />

        <Sky />
        <SkyLife />
        <Water />
        <WorldScene />
        <Avatar />
      </Canvas>
    </div>
  );
}
