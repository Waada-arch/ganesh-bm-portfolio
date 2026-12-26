/**
 * Generates social share artwork + touch icon from original vector compositions.
 * Run: node scripts/generate-brand-assets.mjs
 */
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (...parts) => resolve(root, "public", ...parts);

/* ---------- Open Graph card: 1200 × 630 ---------- */

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f1ece3"/>
      <stop offset="1" stop-color="#e3dccf"/>
    </linearGradient>
    <radialGradient id="washA" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ff5a2c" stop-opacity=".36"/>
      <stop offset="1" stop-color="#ff5a2c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="washB" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#5b4bff" stop-opacity=".26"/>
      <stop offset="1" stop-color="#5b4bff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb" cx=".35" cy=".3" r=".85">
      <stop offset="0" stop-color="#ffe5c7"/>
      <stop offset=".26" stop-color="#ff9d68"/>
      <stop offset=".56" stop-color="#ff5a2c"/>
      <stop offset=".82" stop-color="#6b44c8"/>
      <stop offset="1" stop-color="#1c1033"/>
    </radialGradient>
    <linearGradient id="ringCoral" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5a2c"/>
      <stop offset="1" stop-color="#ffb18b"/>
    </linearGradient>
    <filter id="blur80" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
    <filter id="blur30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <clipPath id="frame"><rect width="1200" height="630"/></clipPath>
  </defs>

  <g clip-path="url(#frame)">
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="1010" cy="150" r="360" fill="url(#washA)"/>
    <circle cx="180" cy="620" r="330" fill="url(#washB)"/>

    <!-- blueprint grid -->
    <g stroke="#121110" stroke-opacity=".055" stroke-width="1">
      ${Array.from({ length: 17 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="630"/>`).join("")}
      ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="1200" y2="${i * 80}"/>`).join("")}
    </g>

    <!-- top bar -->
    <rect x="60" y="46" width="38" height="38" rx="11" fill="#121110"/>
    <path d="M81.5 58.5a9 9 0 1 0 6.3 14.5V66.5h-6.3" fill="none" stroke="#f7f2e9" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="87.8" cy="57.2" r="3.8" fill="#ff5a2c"/>
    <text x="112" y="72" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" letter-spacing="3" fill="#121110">GANESH BM / PORTFOLIO 2026</text>
    <text x="1140" y="72" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="15" letter-spacing="2.5" fill="#6c645a">CREATIVE AI/ML ENGINEER</text>
    <line x1="60" y1="104" x2="1140" y2="104" stroke="#121110" stroke-opacity=".2"/>

    <!-- headline -->
    <text x="52" y="300" font-family="'Arial Black', 'Segoe UI Black', Arial, sans-serif" font-weight="900" font-size="188" letter-spacing="-10" fill="#121110">GANESH</text>
    <text x="52" y="466" font-family="'Arial Black', 'Segoe UI Black', Arial, sans-serif" font-weight="900" font-size="188" letter-spacing="-10" fill="#121110">BM</text>
    <text x="386" y="444" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="58" letter-spacing="-1.5" fill="#121110">Creative</text>
    <text x="610" y="444" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="58" letter-spacing="-1.5" fill="#d33d11">AI/ML</text>
    <text x="386" y="506" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="58" letter-spacing="-1.5" fill="#121110">Engineer</text>

    <!-- signal orb -->
    <g transform="translate(950 302)">
      <circle r="190" fill="#ff5a2c" opacity=".28" filter="url(#blur80)"/>
      <circle r="122" fill="url(#orb)"/>
      <circle r="122" fill="none" stroke="#121110" stroke-opacity=".24" stroke-width="1.5"/>
      <ellipse rx="206" ry="62" fill="none" stroke="#121110" stroke-opacity=".55" stroke-width="1.6" transform="rotate(-25)"/>
      <ellipse rx="224" ry="72" fill="none" stroke="url(#ringCoral)" stroke-width="2.4" transform="rotate(34)"/>
      <ellipse rx="184" ry="56" fill="none" stroke="#5b4bff" stroke-opacity=".72" stroke-width="1.8" stroke-dasharray="3 11" transform="rotate(74)"/>
      <circle cx="186" cy="114" r="10" fill="#ff5a2c"/>
      <circle cx="-191" cy="-76" r="7" fill="#121110"/>
      <circle cx="66" cy="-142" r="6" fill="#f7f2e9" stroke="#121110" stroke-width="1.5"/>
      <circle cx="-110" cy="160" r="5" fill="#5b4bff"/>
    </g>

    <!-- bottom line -->
    <line x1="60" y1="550" x2="1140" y2="550" stroke="#121110" stroke-opacity=".2"/>
    <text x="60" y="592" font-family="Consolas, 'Courier New', monospace" font-size="17" letter-spacing="2.2" fill="#121110">AI AGENT DEVELOPER  ·  APPLIED ML  ·  PYTHON AUTOMATION</text>
    <text x="1140" y="592" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="16" letter-spacing="1.8" fill="#d33d11">ganeshbm-portfolio.netlify.app</text>

    <rect width="1200" height="630" filter="url(#grain)" opacity=".12" style="mix-blend-mode:multiply"/>
    <rect x="10" y="10" width="1180" height="610" rx="26" fill="none" stroke="#121110" stroke-opacity=".16" stroke-width="1.5"/>
  </g>
</svg>`;

await sharp(Buffer.from(ogSvg)).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toFile(pub("og-image.jpg"));
console.log("[brand] public/og-image.jpg — 1200x630");

/* ---------- Apple touch icon: 180 × 180 ---------- */

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#ece7dd"/>
  <rect x="22" y="22" width="136" height="136" rx="34" fill="#121110"/>
  <circle cx="121" cy="58" r="17" fill="#ff5a2c"/>
  <path d="M100 62a30 30 0 1 0 21 50V88H92" fill="none" stroke="#f7f2e9" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="121" cy="88" r="8.4" fill="#f7f2e9"/>
</svg>`;

await sharp(Buffer.from(iconSvg)).png().toFile(pub("apple-touch-icon.png"));
console.log("[brand] public/apple-touch-icon.png — 180x180");
