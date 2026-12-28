import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STOPS } from "../data";
import { useCloneStore } from "../store";

const temp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  desired: new THREE.Vector3(),
  look: new THREE.Vector3(),
  control: new THREE.Vector3(),
  waypoint: new THREE.Vector3()
};

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * Flies the camera along the Bengaluru → Mysuru stops, with one cinematic
 * swing around the palace between Work and Contact.
 */
export default function CameraRig() {
  const { camera: rawCamera, size } = useThree();
  const camera = rawCamera as THREE.PerspectiveCamera;
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const look = useRef(new THREE.Vector3(...STOPS[0].look));
  const lastFov = useRef(0);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, reducedMotion, phase } = useCloneStore.getState();
    const clamped = Math.max(0, Math.min(STOPS.length - 1, progress));
    const i = Math.min(STOPS.length - 2, Math.floor(clamped));
    const t = smooth(Math.min(1, Math.max(0, clamped - i)));
    const from = STOPS[i];
    const to = STOPS[i + 1];

    temp.desired.set(
      THREE.MathUtils.lerp(from.cam[0], to.cam[0], t),
      THREE.MathUtils.lerp(from.cam[1], to.cam[1], t),
      THREE.MathUtils.lerp(from.cam[2], to.cam[2], t)
    );
    temp.look.set(
      THREE.MathUtils.lerp(from.look[0], to.look[0], t),
      THREE.MathUtils.lerp(from.look[1], to.look[1], t),
      THREE.MathUtils.lerp(from.look[2], to.look[2], t)
    );

    // Work → Contact: arc out to the east so the camera sweeps around the palace.
    if (i === 4) {
      const bump = Math.sin(t * Math.PI);
      if (bump > 0.0001) {
        temp.desired.x += bump * 27;
        temp.desired.y += bump * 19;
        temp.desired.z += bump * -6;
      }
    }

    const motion = reducedMotion ? 0.25 : 1;
    const time = state.clock.elapsedTime;
    const swayX = Math.sin(time * 0.36) * 0.055 * motion;
    const swayY = Math.sin(time * 0.49 + 1.3) * 0.03 * motion;
    const pointerScale = reducedMotion || size.width < 768 ? 0 : 1;
    pointer.current.x += (pointerTarget.current.x - pointer.current.x) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 4));
    pointer.current.y += (pointerTarget.current.y - pointer.current.y) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 4));

    temp.desired.x += swayX + pointer.current.x * 0.42 * pointerScale;
    temp.desired.y += swayY - pointer.current.y * 0.22 * pointerScale;
    temp.look.x += pointer.current.x * 0.85 * pointerScale + Math.sin(time * 0.21) * 0.16 * motion;
    temp.look.y += -pointer.current.y * 0.45 * pointerScale + Math.cos(time * 0.27) * 0.1 * motion;

    // Portrait screens: pull the framing back slightly so landmarks still fit.
    const portrait = size.height > size.width * 1.05;
    const fov = portrait ? 63 : size.width < 900 ? 52 : 46;
    if (lastFov.current !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
      lastFov.current = fov;
    }

    if (phase !== "world") {
      // Gentle establishing drift during the preloader hand-off.
      temp.desired.z += 2.2;
      temp.desired.y += 1.1;
    }

    camera.position.copy(temp.desired);
    if (portrait) {
      temp.look.y += 1.25;
    }
    look.current.lerp(temp.look, reducedMotion ? 1 : 1 - Math.exp(-dt * 5.5));
    camera.lookAt(look.current);
  });

  return null;
}
