import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCloneStore } from "../store";

type Palette = {
  top: string;
  mid: string;
  horizon: string;
  sun: string;
  cloudLit: string;
  cloudShadow: string;
  fog: string;
  stars: number;
};

/** One sky per stop; the shader blends smoothly between neighbours as the camera travels. */
const PALETTES: Palette[] = [
  { top: "#5f63ad", mid: "#c88fb4", horizon: "#ffd3a4", sun: "#ffd190", cloudLit: "#ffe9db", cloudShadow: "#9877a7", fog: "#edaab0", stars: 0.0 },
  { top: "#6868b2", mid: "#d298b2", horizon: "#ffd6a3", sun: "#ffd08a", cloudLit: "#ffecdb", cloudShadow: "#a07da9", fog: "#f1afb0", stars: 0.0 },
  { top: "#4c56a3", mid: "#c082b5", horizon: "#ffc999", sun: "#ffc67f", cloudLit: "#ffe3cf", cloudShadow: "#8369a1", fog: "#d697b4", stars: 0.04 },
  { top: "#484a93", mid: "#c27a9f", horizon: "#ffba82", sun: "#ffb868", cloudLit: "#ffdcc2", cloudShadow: "#7a5d95", fog: "#d491a6", stars: 0.14 },
  { top: "#373b84", mid: "#ae618f", horizon: "#ffab78", sun: "#ffad60", cloudLit: "#ffd0b4", cloudShadow: "#684f8c", fog: "#c37f99", stars: 0.24 },
  { top: "#1c2254", mid: "#643a80", horizon: "#e98b84", sun: "#ffbd78", cloudLit: "#e6a0ae", cloudShadow: "#41336c", fog: "#7e578f", stars: 1.0 }
];

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec3 vDir;
  uniform float uTime;
  uniform float uStars;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudShadow;
  uniform vec3 uSunDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = r * p * 2.03 + 11.7;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float y = max(dir.y, -1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, y));
    col = mix(col, uTop, smoothstep(0.16, 0.78, y));

    vec3 sun = normalize(uSunDir);
    float sd = max(dot(dir, sun), 0.0);
    float pulse = 1.0 + 0.08 * sin(uTime * 0.7);
    col += uSunColor * pow(sd, 14.0) * 0.32 * pulse;
    col += uSunColor * pow(sd, 160.0) * 0.85 * pulse;
    col += mix(uSunColor, vec3(1.0, 0.95, 0.85), 0.5) * smoothstep(0.9990, 0.99985, sd) * 1.7;

    // Painterly cloud deck projected onto the sky dome: two layers that visibly
    // roll across the sun as the ride goes on.
    vec2 cuv = dir.xz / max(dir.y + 0.2, 0.06);
    float c1 = fbm(cuv * 1.15 + vec2(uTime * 0.018, 2.4));
    float c2 = fbm(cuv * 2.55 + vec2(-uTime * 0.028, 7.1));
    float cloud = smoothstep(0.44, 0.74, c1 * 0.78 + c2 * 0.36);
    float cloudBand = smoothstep(0.012, 0.13, dir.y) * (1.0 - smoothstep(0.66, 0.96, dir.y));
    cloud *= cloudBand;
    float lit = smoothstep(0.36, 0.82, c2 * 0.75 + (1.0 - c1) * 0.4);
    vec3 cloudCol = mix(uCloudShadow, uCloudLit, lit);
    cloudCol += uSunColor * pow(sd, 5.0) * 0.42;
    col = mix(col, cloudCol, cloud * 0.86);

    // High thin cirrus streaks drifting the other way for extra depth.
    float cirrus = fbm(vec2(cuv.x * 0.55 + uTime * 0.006, cuv.y * 1.9 - uTime * 0.004) + 13.0);
    cirrus = smoothstep(0.56, 0.86, cirrus) * smoothstep(0.08, 0.34, dir.y) * (1.0 - smoothstep(0.7, 0.98, dir.y));
    col = mix(col, mix(uCloudLit, uHorizon, 0.35), cirrus * 0.22);

    // Warm haze along the horizon.
    float haze = exp(-abs(y) * 16.0);
    col = mix(col, uHorizon, haze * 0.32);

    // Stars fade in for the Mysuru dusk: two parallax layers, each twinkling.
    if (uStars > 0.01) {
      vec2 suv = dir.xz / max(dir.y + 0.42, 0.08) * 34.0;
      vec2 si = floor(suv);
      vec2 sf = fract(suv) - 0.5;
      float rnd = hash(si);
      float star = step(0.986, rnd) * smoothstep(0.36, 0.04, length(sf));
      float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + rnd * 60.0);
      vec2 suv2 = dir.xz / max(dir.y + 0.48, 0.08) * 58.0;
      vec2 si2 = floor(suv2);
      vec2 sf2 = fract(suv2) - 0.5;
      float rnd2 = hash(si2 + 7.3);
      float star2 = step(0.992, rnd2) * smoothstep(0.3, 0.03, length(sf2));
      float twinkle2 = 0.5 + 0.5 * sin(uTime * 3.1 + rnd2 * 90.0);
      float skyMask = smoothstep(0.1, 0.45, dir.y);
      col += vec3(1.0, 0.93, 0.86) * (star * twinkle * 1.25 + star2 * twinkle2 * 0.9) * uStars * skyMask;
    }

    // Below the horizon: settle into a muted haze so nothing flashes when flying.
    col = mix(uHorizon * 0.78, col, smoothstep(-0.1, 0.015, dir.y));

    // Subtle vignette at the dome's nadir and zenith.
    col *= 0.94 + 0.06 * smoothstep(-0.5, 0.4, dir.y);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function hexColor(target: THREE.Color, hex: string) {
  return target.set(hex);
}

export default function Sky() {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { scene } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStars: { value: 0 },
      uTop: { value: new THREE.Color(PALETTES[0].top) },
      uMid: { value: new THREE.Color(PALETTES[0].mid) },
      uHorizon: { value: new THREE.Color(PALETTES[0].horizon) },
      uSunColor: { value: new THREE.Color(PALETTES[0].sun) },
      uCloudLit: { value: new THREE.Color(PALETTES[0].cloudLit) },
      uCloudShadow: { value: new THREE.Color(PALETTES[0].cloudShadow) },
      uSunDir: { value: new THREE.Vector3(-0.3, 0.17, -1).normalize() }
    }),
    []
  );

  const fog = useMemo(() => new THREE.Fog(PALETTES[0].fog, 55, 245), []);
  const colors = useMemo(
    () => ({
      top: new THREE.Color(),
      mid: new THREE.Color(),
      horizon: new THREE.Color(),
      sun: new THREE.Color(),
      cloudLit: new THREE.Color(),
      cloudShadow: new THREE.Color(),
      fog: new THREE.Color()
    }),
    []
  );

  useMemo(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, reducedMotion } = useCloneStore.getState();
    if (mesh.current) {
      const cam = state.camera;
      mesh.current.position.copy(cam.position);
    }
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += reducedMotion ? dt * 0.15 : dt;
    // The sky slowly darkens over the two-region journey.
    const clamped = Math.max(0, Math.min(PALETTES.length - 1, progress));
    const i = Math.min(PALETTES.length - 2, Math.floor(clamped));
    const t = THREE.MathUtils.smoothstep(clamped - i, 0, 1);
    const a = PALETTES[i];
    const b = PALETTES[i + 1];
    hexColor(colors.top, a.top).lerp(new THREE.Color(b.top), t);
    hexColor(colors.mid, a.mid).lerp(new THREE.Color(b.mid), t);
    hexColor(colors.horizon, a.horizon).lerp(new THREE.Color(b.horizon), t);
    hexColor(colors.sun, a.sun).lerp(new THREE.Color(b.sun), t);
    hexColor(colors.cloudLit, a.cloudLit).lerp(new THREE.Color(b.cloudLit), t);
    hexColor(colors.cloudShadow, a.cloudShadow).lerp(new THREE.Color(b.cloudShadow), t);
    hexColor(colors.fog, a.fog).lerp(new THREE.Color(b.fog), t);
    (u.uTop.value as THREE.Color).copy(colors.top);
    (u.uMid.value as THREE.Color).copy(colors.mid);
    (u.uHorizon.value as THREE.Color).copy(colors.horizon);
    (u.uSunColor.value as THREE.Color).copy(colors.sun);
    (u.uCloudLit.value as THREE.Color).copy(colors.cloudLit);
    (u.uCloudShadow.value as THREE.Color).copy(colors.cloudShadow);
    u.uStars.value = a.stars + (b.stars - a.stars) * t;
    fog.color.copy(colors.fog);
  });

  return (
    <mesh ref={mesh} renderOrder={-100} frustumCulled={false}>
      <sphereGeometry args={[420, 40, 28]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        depthTest={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
}
