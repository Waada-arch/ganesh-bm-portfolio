import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * "Signal Core" — an original WebGL centrepiece for the hero.
 * A liquid, iridescent orb with procedural vertex displacement, orbiting
 * wire rings and particle dust. Reacts to the pointer; pauses off-screen.
 */

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDistort;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  varying float vNoise;

  // Simplex 3D noise — Ian McEwan, Ashima Arts (MIT)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vec3 p = position;
    float n1 = snoise(p * 1.08 + vec3(0.0, uTime * 0.22, uTime * 0.06));
    float n2 = snoise(p * 2.5 + vec3(uTime * 0.13, 0.0, -uTime * 0.09));
    float disp = n1 * 0.24 + n2 * 0.055;
    p += normal * disp * uDistort;
    vNoise = n1;
    vPos = p;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec3 uColorD;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  varying float vNoise;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.3);
    vec3 L = normalize(vec3(0.55, 0.82, 0.62));
    float lambert = clamp(dot(N, L), 0.0, 1.0);
    float wrap = clamp((dot(N, L) + 0.5) / 1.5, 0.0, 1.0);
    float band = smoothstep(-0.4, 0.45, sin(vNoise * 3.4 + vPos.y * 2.3 + uTime * 0.32));
    vec3 base = mix(uColorD, uColorA, smoothstep(0.0, 0.92, wrap + vNoise * 0.2));
    base = mix(base, uColorB, band * 0.46 * (0.32 + lambert * 0.68));
    vec3 col = mix(base, uColorC, fres * 0.82);
    vec3 R = reflect(-V, N);
    float spec = pow(max(dot(R, normalize(vec3(0.45, 0.85, 0.9))), 0.0), 24.0);
    col += vec3(1.0, 0.9, 0.82) * spec * 0.7;
    col += vec3(1.0, 0.6, 0.38) * pow(ndv, 3.0) * 0.12;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function shellPositions(count: number, minR: number, maxR: number, seed: number, flatten = 0.86): Float32Array {
  const positions = new Float32Array(count * 3);
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const r = minR + rand() * (maxR - minR);
    const sq = Math.sqrt(1 - u * u);
    positions[i * 3] = r * sq * Math.cos(theta);
    positions[i * 3 + 1] = r * u * flatten;
    positions[i * 3 + 2] = r * sq * Math.sin(theta);
  }
  return positions;
}

function makePointsGeometry(positions: Float32Array): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geo;
}

function OrbRig({ reduced }: { reduced: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const orb = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const dust = useRef<THREE.Points>(null);
  const embersA = useRef<THREE.Points>(null);
  const embersB = useRef<THREE.Points>(null);

  const orbGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.58, 30), []);
  const orbMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uDistort: { value: 1 },
          uColorA: { value: new THREE.Color("#ff5a2c") },
          uColorB: { value: new THREE.Color("#ffd0a6") },
          uColorC: { value: new THREE.Color("#5646ff") },
          uColorD: { value: new THREE.Color("#1c1033") }
        }
      }),
    []
  );

  const geometries = useMemo(() => {
    const dense = typeof window !== "undefined" && window.innerWidth < 760 ? 0.55 : 1;
    return {
      dust: makePointsGeometry(shellPositions(Math.round(320 * dense), 2.15, 3.55, 19)),
      embersA: makePointsGeometry(shellPositions(Math.round(64 * dense), 1.95, 3.1, 77, 0.9)),
      embersB: makePointsGeometry(shellPositions(Math.round(38 * dense), 2.0, 3.3, 131, 0.8))
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    orbMaterial.uniforms.uTime.value = t;

    if (orb.current) {
      orb.current.rotation.y += dt * 0.16;
      orb.current.rotation.z = Math.sin(t * 0.24) * 0.07;
      const pulse = 1 + Math.sin(t * 0.9) * 0.016;
      orb.current.scale.setScalar(pulse);
    }
    if (ringA.current) ringA.current.rotation.z += dt * 0.16;
    if (ringB.current) ringB.current.rotation.z -= dt * 0.22;
    if (ringC.current) ringC.current.rotation.z += dt * 0.3;
    if (dust.current) dust.current.rotation.y += dt * 0.025;
    if (embersA.current) embersA.current.rotation.y -= dt * 0.05;
    if (embersB.current) embersB.current.rotation.y += dt * 0.04;

    if (rig.current) {
      const tx = reduced ? 0 : state.pointer.x * 0.42;
      const ty = reduced ? 0 : -state.pointer.y * 0.26;
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, tx, 0.045);
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, ty, 0.045);
      rig.current.position.y = Math.sin(t * 0.62) * 0.075;
    }
  });

  return (
    <group ref={rig}>
      <mesh geometry={orbGeometry} material={orbMaterial} ref={orb} />

      {/* ink orbit */}
      <group rotation={[1.16, 0.18, 0.12]}>
        <mesh ref={ringA}>
          <torusGeometry args={[2.38, 0.011, 8, 220]} />
          <meshBasicMaterial color="#17130f" transparent opacity={0.58} />
        </mesh>
      </group>

      {/* vermilion orbit with a satellite */}
      <group rotation={[0.98, -0.58, 0.5]}>
        <mesh ref={ringB}>
          <torusGeometry args={[2.72, 0.016, 8, 240]} />
          <meshBasicMaterial color="#ff5a2c" transparent opacity={0.9} />
          <mesh position={[2.72, 0, 0]}>
            <sphereGeometry args={[0.085, 24, 24]} />
            <meshBasicMaterial color="#ff5a2c" />
          </mesh>
        </mesh>
      </group>

      {/* violet orbit with an ink satellite */}
      <group rotation={[0.62, 0.82, -0.25]}>
        <mesh ref={ringC}>
          <torusGeometry args={[2.12, 0.012, 8, 200]} />
          <meshBasicMaterial color="#5646ff" transparent opacity={0.6} />
          <mesh position={[-2.12, 0, 0]}>
            <sphereGeometry args={[0.07, 20, 20]} />
            <meshBasicMaterial color="#17130f" />
          </mesh>
        </mesh>
      </group>

      <points ref={dust} geometry={geometries.dust}>
        <pointsMaterial color="#1b1613" size={0.036} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
      </points>
      <points ref={embersA} geometry={geometries.embersA}>
        <pointsMaterial color="#ff5a2c" size={0.075} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
      </points>
      <points ref={embersB} geometry={geometries.embersB}>
        <pointsMaterial color="#5646ff" size={0.06} sizeAttenuation transparent opacity={0.8} depthWrite={false} />
      </points>
    </group>
  );
}

export default function HeroScene({ active = true, reduced = false }: { active?: boolean; reduced?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.7], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={!reduced && active ? "always" : "demand"}
      style={{ background: "transparent" }}
      aria-hidden="true"
    >
      <OrbRig reduced={reduced} />
    </Canvas>
  );
}
