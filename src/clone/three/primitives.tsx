import { useMemo } from "react";
import * as THREE from "three";

/* ------------------------------- Glow sprite ------------------------------- */

let glowTexture: THREE.CanvasTexture | null = null;

function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.55)");
    g.addColorStop(0.6, "rgba(255,255,255,0.14)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  glowTexture = new THREE.CanvasTexture(canvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

export function GlowSprite({
  position,
  color = "#ffd08a",
  size = 3,
  opacity = 0.55
}: {
  position: [number, number, number];
  color?: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <sprite position={position} scale={[size, size, 1]} renderOrder={5}>
      <spriteMaterial
        map={getGlowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </sprite>
  );
}

/* ------------------------------ Window facade ------------------------------ */

const windowCache = new Map<string, THREE.CanvasTexture>();

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getWindowTexture(variant: number) {
  const key = String(variant);
  const cached = windowCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = seeded(4111 + variant * 977);
    const bases = ["#37406f", "#3e4378", "#4a3f72", "#313c68"];
    ctx.fillStyle = bases[variant % bases.length];
    ctx.fillRect(0, 0, 128, 256);
    // subtle vertical gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "rgba(255,255,255,0.08)");
    grad.addColorStop(1, "rgba(10,8,30,0.22)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    const cols = 6;
    const rows = 15;
    const padX = 7;
    const padY = 7;
    const gapX = 5;
    const gapY = 4;
    const cellW = (128 - padX * 2 - gapX * (cols - 1)) / cols;
    const cellH = (256 - padY * 2 - gapY * (rows - 1)) / rows;
    const lit = ["#ffd899", "#ffcf8a", "#ffe4b8", "#ffc07c", "#9fd4ff", "#e8b1c9"];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = padX + c * (cellW + gapX);
        const y = padY + r * (cellH + gapY);
        const isLit = rand() > 0.48;
        if (isLit) {
          ctx.fillStyle = lit[Math.floor(rand() * lit.length)];
          ctx.globalAlpha = 0.62 + rand() * 0.38;
        } else {
          ctx.fillStyle = "#1e2447";
          ctx.globalAlpha = 0.85;
        }
        ctx.fillRect(x, y, cellW, cellH);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(20,16,44,0.34)";
        ctx.fillRect(x + cellW * 0.47, y, 1.2, cellH);
      }
      // floor slab line
      ctx.fillStyle = "rgba(255,220,190,0.07)";
      ctx.fillRect(padX, padY + r * (cellH + gapY) + cellH + gapY * 0.35, 128 - padX * 2, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  windowCache.set(key, tex);
  return tex;
}

export function Tower({
  position,
  size,
  variant = 0,
  accent = false,
  rotation = 0
}: {
  position: [number, number, number];
  size: [number, number, number];
  variant?: number;
  accent?: boolean;
  rotation?: number;
}) {
  const texture = useMemo(() => getWindowTexture(variant), [variant]);
  const w = size[0];
  const h = size[1];
  const d = size[2];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive={new THREE.Color("#ffd8a2")}
          emissiveIntensity={1.05}
          color="#ffffff"
          roughness={0.42}
          metalness={0.25}
        />
      </mesh>
      {/* Roof cap + trim */}
      <mesh position={[0, h + 0.16, 0]}>
        <boxGeometry args={[w * 0.86, 0.32, d * 0.86]} />
        <meshStandardMaterial color={accent ? "#f0c8a8" : "#b7a6cc"} roughness={0.5} />
      </mesh>
      <mesh position={[0, h + 0.55, 0]}>
        <boxGeometry args={[w * 0.4, 0.5, d * 0.4]} />
        <meshStandardMaterial color="#8a7ca8" roughness={0.55} />
      </mesh>
      {h > 13 ? (
        <mesh position={[0, h + 1.5, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 1.8, 6]} />
          <meshStandardMaterial color="#d8b8c8" roughness={0.4} metalness={0.3} />
        </mesh>
      ) : null}
    </group>
  );
}

/* --------------------------------- Trees ---------------------------------- */

const FOLIAGE = ["#387567", "#468572", "#2f6a67", "#579272", "#3f8071"];

export function Tree({
  position,
  scale = 1,
  variant = 0,
  palm = false
}: {
  position: [number, number, number];
  scale?: number;
  variant?: number;
  palm?: boolean;
}) {
  const leaf = FOLIAGE[variant % FOLIAGE.length];
  if (palm) {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.12, 0.2, 3.6, 7]} />
          <meshStandardMaterial color="#7a5a4d" roughness={0.85} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]} position={[0, 3.55, 0]}>
              <mesh position={[0.95, 0.1, 0]} rotation={[0, 0, -0.45]} scale={[1.5, 0.22, 0.55]}>
                <sphereGeometry args={[0.95, 9, 6]} />
                <meshStandardMaterial color={leaf} roughness={0.85} flatShading />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  }
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.16, 0.28, 2.3, 8]} />
        <meshStandardMaterial color="#6d4d47" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.8, 0]} scale={[1.15, 0.95, 1.05]}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color={leaf} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[-0.72, 2.35, 0.25]} scale={[0.95, 0.8, 0.9]}>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color={FOLIAGE[(variant + 1) % FOLIAGE.length]} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0.7, 2.45, -0.2]} scale={[0.9, 0.82, 0.9]}>
        <icosahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial color={FOLIAGE[(variant + 2) % FOLIAGE.length]} roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0.1, 3.55, -0.1]} scale={[0.7, 0.75, 0.7]}>
        <icosahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color={FOLIAGE[(variant + 3) % FOLIAGE.length]} roughness={0.86} flatShading />
      </mesh>
    </group>
  );
}

/* --------------------------------- Lamps ---------------------------------- */

export function Lamp({
  position,
  scale = 1,
  glow = true,
  color = "#ffd18f"
}: {
  position: [number, number, number];
  scale?: number;
  glow?: boolean;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.26, 0.36, 0.4, 10]} />
        <meshStandardMaterial color="#4e435f" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.075, 0.13, 3.8, 10]} />
        <meshStandardMaterial color="#4e435f" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 4.08, 0]}>
        <cylinderGeometry args={[0.26, 0.18, 0.12, 10]} />
        <meshStandardMaterial color="#4e435f" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 4.42, 0]}>
        <sphereGeometry args={[0.3, 14, 12]} />
        <meshStandardMaterial color="#fff0c8" emissive={color} emissiveIntensity={1.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.78, 0]}>
        <coneGeometry args={[0.4, 0.36, 8]} />
        <meshStandardMaterial color="#4e435f" roughness={0.55} metalness={0.25} />
      </mesh>
      {glow ? <GlowSprite position={[0, 4.42, 0]} color={color} size={3.4} opacity={0.52} /> : null}
    </group>
  );
}

/* -------------------------------- Fountain -------------------------------- */

export function Fountain({
  position,
  scale = 1,
  active = true
}: {
  position: [number, number, number];
  scale?: number;
  active?: boolean;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[2.6, 2.8, 0.56, 28]} />
        <meshStandardMaterial color="#e3c5b6" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.35, 28]} />
        <meshStandardMaterial color="#6488cf" roughness={0.2} metalness={0.35} emissive="#4b6bb8" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.36, 0.55, 0.8, 14]} />
        <meshStandardMaterial color="#e9cdbe" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.95, 0.55, 0.36, 18]} />
        <meshStandardMaterial color="#edd3c4" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.18, 0.3, 0.72, 12]} />
        <meshStandardMaterial color="#e9cdbe" roughness={0.7} />
      </mesh>
      {active ? (
        <group>
          <mesh position={[0, 2.5, 0]}>
            <coneGeometry args={[0.22, 1.5, 10, 1, true]} />
            <meshBasicMaterial color="#fff4e6" transparent opacity={0.38} depthWrite={false} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <sphereGeometry args={[0.42, 12, 10]} />
            <meshBasicMaterial color="#f4f7ff" transparent opacity={0.32} depthWrite={false} />
          </mesh>
          <GlowSprite position={[0, 2.3, 0]} color="#ffe6d1" size={3.2} opacity={0.34} />
        </group>
      ) : null}
    </group>
  );
}

/* ----------------------------- Small dome helper --------------------------- */

export function MiniDome({
  position,
  radius = 1.4,
  drumHeight = 1.8,
  color = "#f0d1ad",
  trim = "#d69d6f",
  finial = true
}: {
  position: [number, number, number];
  radius?: number;
  drumHeight?: number;
  color?: string;
  trim?: string;
  finial?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, drumHeight / 2, 0]}>
        <cylinderGeometry args={[radius * 0.88, radius * 0.95, drumHeight, 14]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[0, drumHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.9, radius * 0.08, 6, 20]} />
        <meshStandardMaterial color={trim} roughness={0.5} emissive={trim} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, drumHeight, 0]} scale={[1, 0.92, 1]}>
        <sphereGeometry args={[radius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color={color} roughness={0.55} emissive="#ffb76e" emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, drumHeight + radius * 0.62, 0]}>
        <sphereGeometry args={[radius * 0.13, 10, 8]} />
        <meshStandardMaterial color="#f5c26b" roughness={0.3} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.3} />
      </mesh>
      {finial ? (
        <mesh position={[0, drumHeight + radius * 0.86, 0]}>
          <coneGeometry args={[radius * 0.09, radius * 0.62, 8]} />
          <meshStandardMaterial color="#f3bd62" roughness={0.3} metalness={0.55} emissive="#ffb347" emissiveIntensity={0.25} />
        </mesh>
      ) : null}
    </group>
  );
}
