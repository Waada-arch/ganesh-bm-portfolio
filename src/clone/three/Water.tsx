import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCloneStore } from "../store";

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec3 vWorld;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uFar;
  uniform vec3 uGlow;
  uniform vec3 uSparkle;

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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = r * p * 2.04 + 5.3;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vWorld.xz;
    float n1 = fbm(p * 0.28 + vec2(uTime * 0.1, uTime * 0.05));
    float n2 = fbm(p * 0.85 + vec2(-uTime * 0.16, uTime * 0.11));
    float ripple = fbm(vec2(p.x * 1.5, p.y * 3.8) + vec2(uTime * 0.33, -uTime * 0.5));

    float far = smoothstep(-19.0, 7.5, p.y);
    vec3 base = mix(uFar, mix(uDeep, uShallow, smoothstep(0.28, 0.78, n2 * 0.65 + n1 * 0.45)), far);

    // Horizontal ripple bands catch the low sun.
    float bands = sin(p.y * 3.1 + n1 * 8.5 + uTime * 1.05) * 0.5 + 0.5;
    float glint = smoothstep(0.58, 0.9, bands * 0.5 + n2 * 0.62);

    // A warm sun path runs down the middle-left of the river, wobbling with the swell.
    float wobble = sin(uTime * 0.8 + p.y * 0.35) * 1.1;
    float streak = exp(-pow((p.x + 5.5 + wobble) / 12.0, 2.0)) * smoothstep(-20.0, -15.0, p.y) * (1.0 - smoothstep(3.0, 8.5, p.y));
    base += uGlow * streak * (0.22 + glint * 0.7) * 0.9;
    base = mix(base, uShallow * 1.12, (1.0 - far) * 0.55);

    // Twinkling specular sparkles.
    float sp1 = pow(noise(p * vec2(3.0, 5.2) + vec2(uTime * 0.45, -uTime * 0.32)), 11.0);
    float sp2 = pow(noise(p * vec2(5.1, 2.4) - vec2(uTime * 0.3, uTime * 0.42)), 14.0);
    base += uSparkle * (sp1 + sp2 * 0.8) * (0.35 + glint * 0.95 + streak * 0.9) * 2.1;

    // Soft shimmer of foam near the banks.
    float foam = smoothstep(0.7, 0.95, ripple) * (1.0 - far) * 0.12;
    base += vec3(1.0, 0.9, 0.86) * foam;

    gl_FragColor = vec4(base, 1.0);
  }
`;

export default function Water() {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#2f5fa8") },
      uShallow: { value: new THREE.Color("#6d8ed6") },
      uFar: { value: new THREE.Color("#e6a6ad") },
      uGlow: { value: new THREE.Color("#ffd6a1") },
      uSparkle: { value: new THREE.Color("#fff2dd") }
    }),
    []
  );

  useFrame((_, delta) => {
    if (!mat.current) return;
    const { reducedMotion } = useCloneStore.getState();
    mat.current.uniforms.uTime.value += (reducedMotion ? 0.25 : 1) * Math.min(delta, 0.05);
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.56, -7]}>
      <planeGeometry args={[360, 34, 1, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
}
