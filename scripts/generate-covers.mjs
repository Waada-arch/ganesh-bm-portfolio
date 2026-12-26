/**
 * Generates original vector cover art for the two projects that have no UI screenshot:
 *   - Bioverse Nexus  → public/projects/bioverse-cover.svg
 *   - House Price Prediction → public/projects/house-price-cover.svg
 * Purely procedural (no external assets), deterministic, crisp at any size.
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "public/projects");
await mkdir(outDir, { recursive: true });

const f = (n) => Number(n.toFixed(2));

/* ------------------------------------------------------------------ */
/* 1. BIOVERSE NEXUS — genome fusion bloom                             */
/* ------------------------------------------------------------------ */
function bioverseCover() {
  const W = 1600, H = 1200, cx = 800, cy = 560;
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Abstract illustration of a glowing hybrid organism blooming from intertwined DNA strands">`);
  parts.push(`<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#041310"/><stop offset=".5" stop-color="#07201c"/><stop offset="1" stop-color="#03100f"/>
    </linearGradient>
    <radialGradient id="b1" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1fe3a8" stop-opacity=".85"/><stop offset="1" stop-color="#1fe3a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="b2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a4c" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a4c" stop-opacity="0"/></radialGradient>
    <radialGradient id="b3" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6c5cff" stop-opacity=".7"/><stop offset="1" stop-color="#6c5cff" stop-opacity="0"/></radialGradient>
    <linearGradient id="strandA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#36f0bd"/><stop offset=".5" stop-color="#ffb36b"/><stop offset="1" stop-color="#8b78ff"/></linearGradient>
    <linearGradient id="strandB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b78ff"/><stop offset=".5" stop-color="#ff7a52"/><stop offset="1" stop-color="#36f0bd"/></linearGradient>
    <radialGradient id="core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7e8"/><stop offset=".28" stop-color="#ffc27a"/><stop offset=".62" stop-color="#ff6a3d"/><stop offset="1" stop-color="#7b2a55"/></radialGradient>
    <radialGradient id="petalA" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#ffd08a" stop-opacity=".95"/><stop offset=".55" stop-color="#ff6a3d" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient>
    <radialGradient id="petalB" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#a5ffe2" stop-opacity=".9"/><stop offset=".55" stop-color="#22c99b" stop-opacity=".45"/><stop offset="1" stop-color="#22c99b" stop-opacity="0"/></radialGradient>
    <radialGradient id="petalC" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#c9c0ff" stop-opacity=".9"/><stop offset=".55" stop-color="#6c5cff" stop-opacity=".45"/><stop offset="1" stop-color="#6c5cff" stop-opacity="0"/></radialGradient>
    <filter id="blurXL" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="150"/></filter>
    <filter id="blurM" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="blurS" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>
  </defs>`);
  parts.push(`<g clip-path="url(#frame)">`);
  parts.push(`<rect width="${W}" height="${H}" fill="url(#bg)"/>`);
  parts.push(`<circle cx="1180" cy="230" r="430" fill="url(#b1)" filter="url(#blurXL)" opacity=".8"/>`);
  parts.push(`<circle cx="290" cy="930" r="470" fill="url(#b2)" filter="url(#blurXL)" opacity=".72"/>`);
  parts.push(`<circle cx="1350" cy="980" r="360" fill="url(#b3)" filter="url(#blurXL)" opacity=".7"/>`);

  // Fine blueprint grid
  parts.push(`<g stroke="#c9fff0" stroke-opacity=".055" stroke-width="1">`);
  for (let x = 0; x <= W; x += 80) parts.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`);
  for (let y = 0; y <= H; y += 80) parts.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`);
  parts.push(`</g>`);

  // Specimen ring + ticks
  parts.push(`<g transform="translate(${cx} ${cy})" fill="none" stroke="#d9fff2">`);
  [300, 372, 452].forEach((r, i) => {
    parts.push(`<circle r="${r}" stroke-opacity="${0.22 - i * 0.05}" stroke-width="1.4" ${i === 1 ? 'stroke-dasharray="3 14"' : ""}/>`);
  });
  for (let a = 0; a < 360; a += 5) {
    const rad = (a * Math.PI) / 180;
    const r1 = 452, r2 = a % 30 === 0 ? 478 : 464;
    parts.push(`<line x1="${f(Math.cos(rad) * r1)}" y1="${f(Math.sin(rad) * r1)}" x2="${f(Math.cos(rad) * r2)}" y2="${f(Math.sin(rad) * r2)}" stroke-opacity="${a % 30 === 0 ? 0.55 : 0.28}" stroke-width="1.4"/>`);
  }
  parts.push(`</g>`);

  // Intertwined DNA strands
  const strand = (phase) => {
    const pts = [];
    for (let x = -80; x <= W + 80; x += 16) {
      const t = (x / W) * Math.PI * 2.35 + phase;
      const y = cy + 168 * Math.sin(t) + 26 * Math.sin(t * 0.5 + phase);
      pts.push([x, y]);
    }
    return pts;
  };
  const a = strand(-0.35), b = strand(Math.PI - 0.35);
  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${f(p[0])} ${f(p[1])}`).join(" ");
  // rungs
  parts.push(`<g stroke="#ecfff8" stroke-opacity=".2" stroke-width="2.2" stroke-linecap="round">`);
  for (let i = 4; i < a.length - 4; i += 4) {
    parts.push(`<line x1="${f(a[i][0])}" y1="${f(a[i][1])}" x2="${f(b[i][0])}" y2="${f(b[i][1])}"/>`);
  }
  parts.push(`</g>`);
  parts.push(`<path d="${toPath(a)}" fill="none" stroke="#34f0bd" stroke-opacity=".28" stroke-width="26" filter="url(#blurS)"/>`);
  parts.push(`<path d="${toPath(b)}" fill="none" stroke="#ff8a52" stroke-opacity=".28" stroke-width="26" filter="url(#blurS)"/>`);
  parts.push(`<path d="${toPath(a)}" fill="none" stroke="url(#strandA)" stroke-width="8" stroke-linecap="round"/>`);
  parts.push(`<path d="${toPath(b)}" fill="none" stroke="url(#strandB)" stroke-width="8" stroke-linecap="round"/>`);
  // nodes
  a.forEach((p, i) => { if (i % 7 === 3) parts.push(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="11" fill="#eafff7" opacity=".92"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="22" fill="#34f0bd" opacity=".22"/>`); });
  b.forEach((p, i) => { if (i % 7 === 5) parts.push(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="9" fill="#fff1e2" opacity=".9"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="20" fill="#ff8a52" opacity=".22"/>`); });

  // Hybrid bloom — 18 petals alternating three gradients
  const petals = 18;
  for (let i = 0; i < petals; i++) {
    const angle = (360 / petals) * i + 8;
    const grad = ["petalA", "petalC", "petalB"][i % 3];
    const len = i % 2 === 0 ? 330 : 262;
    parts.push(`<g transform="translate(${cx} ${cy}) rotate(${angle})"><ellipse cx="0" cy="${-len * 0.58}" rx="${i % 2 === 0 ? 58 : 42}" ry="${len * 0.58}" fill="url(#${grad})" opacity=".88"/></g>`);
  }
  parts.push(`<circle cx="${cx}" cy="${cy}" r="120" fill="#04120f" opacity=".72" filter="url(#blurM)"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="112" fill="url(#core)"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="#fff4e3" stroke-opacity=".55" stroke-width="2"/>`);
  parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="252" ry="86" fill="none" stroke="#d9fff2" stroke-opacity=".55" stroke-width="2" transform="rotate(-24 ${cx} ${cy})"/>`);
  parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="286" ry="96" fill="none" stroke="#ffb37a" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 12" transform="rotate(32 ${cx} ${cy})"/>`);
  parts.push(`<circle cx="${f(cx + 252 * Math.cos((-24 * Math.PI) / 180))}" cy="${f(cy + 252 * Math.sin((-24 * Math.PI) / 180))}" r="10" fill="#d9fff2"/>`);
  parts.push(`<circle cx="${f(cx - 286 * Math.cos((32 * Math.PI) / 180))}" cy="${f(cy - 286 * Math.sin((32 * Math.PI) / 180))}" r="8" fill="#ffb37a"/>`);

  // drifting spores
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 5;
    const col = ["#8ff5d6", "#ffc08a", "#b9b0ff", "#ffffff"][i % 4];
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}" opacity="${f(0.25 + rnd() * 0.5)}"/>`);
  }

  // Labels
  const mono = `font-family="Consolas, 'Courier New', monospace" letter-spacing="4"`;
  parts.push(`<text x="72" y="96" ${mono} font-size="25" fill="#cffff0" opacity=".88">BIOVERSE NEXUS / HYBRID ORGANISM LAB</text>`);
  parts.push(`<text x="${W - 72}" y="96" text-anchor="end" ${mono} font-size="25" fill="#cffff0" opacity=".7">SPECIMEN 07 — GENOME FUSION</text>`);
  parts.push(`<line x1="72" y1="128" x2="${W - 72}" y2="128" stroke="#d9fff2" stroke-opacity=".25"/>`);
  parts.push(`<text x="72" y="${H - 62}" ${mono} font-size="24" fill="#d9fff2" opacity=".82">DJANGO · OPENROUTER · MAGIC HOUR</text>`);
  parts.push(`<text x="${W - 72}" y="${H - 62}" text-anchor="end" ${mono} font-size="24" fill="#d9fff2" opacity=".62">TRAITS / BENEFITS / RISKS</text>`);
  // Giant ghost wordmark
  parts.push(`<text x="60" y="${H - 110}" font-family="'Segoe UI', 'Arial Black', Arial, sans-serif" font-weight="900" font-size="250" letter-spacing="-12" fill="#eafff7" opacity=".06">BIOVERSE</text>`);
  // grain + vignette
  parts.push(`<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".16" style="mix-blend-mode:overlay"/>`);
  parts.push(`<rect width="${W}" height="${H}" fill="none" stroke="#03100e" stroke-width="60" opacity=".5"/>`);
  parts.push(`</g></svg>`);
  return parts.join("");
}

/* ------------------------------------------------------------------ */
/* 2. HOUSE PRICE PREDICTION — regression study, editorial data art     */
/* ------------------------------------------------------------------ */
function housePriceCover() {
  const W = 1600, H = 1200;
  const parts = [];
  const plot = { x: 110, y: 210, w: 830, h: 760 };
  const ink = "#16130f", paper = "#efe9de", coral = "#ff5a2c";
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Editorial illustration of a house price regression model: scattered data points rising along a fitted curve">`);
  parts.push(`<defs>
    <linearGradient id="hpbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4efe6"/><stop offset="1" stop-color="#e7dfd1"/></linearGradient>
    <linearGradient id="hpLine" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#16130f"/><stop offset=".55" stop-color="#16130f"/><stop offset="1" stop-color="#ff5a2c"/></linearGradient>
    <radialGradient id="hpSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb38a"/><stop offset=".55" stop-color="#ff5a2c"/><stop offset="1" stop-color="#c9350c"/></radialGradient>
    <filter id="hpGrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    <filter id="hpBlur"><feGaussianBlur stdDeviation="60"/></filter>
    <clipPath id="hpFrame"><rect width="${W}" height="${H}"/></clipPath>
  </defs>`);
  parts.push(`<g clip-path="url(#hpFrame)">`);
  parts.push(`<rect width="${W}" height="${H}" fill="url(#hpbg)"/>`);
  // Right ink panel
  parts.push(`<rect x="1030" y="0" width="570" height="${H}" fill="${ink}"/>`);
  parts.push(`<circle cx="1320" cy="430" r="215" fill="url(#hpSun)" opacity=".95"/>`);
  parts.push(`<circle cx="1320" cy="430" r="215" fill="none" stroke="#f6efe4" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 14"/>`);
  parts.push(`<circle cx="1320" cy="430" r="286" fill="none" stroke="#f6efe4" stroke-opacity=".18" stroke-width="2"/>`);
  parts.push(`<ellipse cx="1260" cy="940" rx="360" ry="150" fill="#ff5a2c" opacity=".38" filter="url(#hpBlur)"/>`);

  // Mono labels
  const mono = `font-family="Consolas, 'Courier New', monospace" letter-spacing="4"`;
  const monoSm = `font-family="Consolas, 'Courier New', monospace" letter-spacing="2.2"`;
  parts.push(`<text x="72" y="92" ${mono} font-size="25" fill="${ink}" opacity=".85">HOUSE PRICE PREDICTION</text>`);
  parts.push(`<text x="${W - 72}" y="92" text-anchor="end" ${mono} font-size="25" fill="${paper}" opacity=".86">REG. STUDY / 01</text>`);
  parts.push(`<text x="72" y="134" ${mono} font-size="18" fill="${ink}" opacity=".55">SCIKIT-LEARN · PANDAS · NUMPY · MATPLOTLIB · SEABORN</text>`);

  // Plot grid
  parts.push(`<g stroke="${ink}" stroke-opacity=".13" stroke-width="1.5">`);
  for (let i = 0; i <= 8; i++) { const x = plot.x + (plot.w / 8) * i; parts.push(`<line x1="${f(x)}" y1="${plot.y}" x2="${f(x)}" y2="${plot.y + plot.h}"/>`); }
  for (let j = 0; j <= 6; j++) { const y = plot.y + (plot.h / 6) * j; parts.push(`<line x1="${plot.x}" y1="${f(y)}" x2="${plot.x + plot.w}" y2="${f(y)}"/>`); }
  parts.push(`</g>`);
  // axes
  parts.push(`<line x1="${plot.x}" y1="${plot.y + plot.h}" x2="${plot.x + plot.w + 20}" y2="${plot.y + plot.h}" stroke="${ink}" stroke-width="3"/>`);
  parts.push(`<line x1="${plot.x}" y1="${plot.y - 20}" x2="${plot.x}" y2="${plot.y + plot.h}" stroke="${ink}" stroke-width="3"/>`);
  const curveY = (t) => plot.y + plot.h - (0.86 * (1 - Math.pow(1 - t, 1.9)) + 0.05) * plot.h; // concave, rising, easing
  const curveX = (t) => plot.x + 40 + t * (plot.w - 80);

  // area fill under curve
  const curvePts = [];
  for (let i = 0; i <= 80; i++) curvePts.push([curveX(i / 80), curveY(i / 80)]);
  parts.push(`<path d="M${f(curvePts[0][0])} ${plot.y + plot.h} ${curvePts.map((p) => `L${f(p[0])} ${f(p[1])}`).join(" ")} L${f(curvePts[curvePts.length - 1][0])} ${plot.y + plot.h} Z" fill="${coral}" opacity=".10"/>`);

  // scatter (deterministic)
  let seed = 23;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 78; i++) {
    const t = rnd();
    const x = curveX(t) + (rnd() - 0.5) * 46;
    const spread = 70 + 46 * t;
    const y = curveY(t) + (rnd() + rnd() + rnd() - 1.5) * spread * 0.62;
    const isAccent = i >= 74;
    parts.push(`<circle cx="${f(x)}" cy="${f(Math.max(plot.y + 12, Math.min(plot.y + plot.h - 12, y)))}" r="${isAccent ? 15 : f(7 + rnd() * 6)}" fill="${isAccent ? coral : ink}" opacity="${isAccent ? 1 : f(0.34 + rnd() * 0.5)}"/>`);
  }
  // curve with soft under-glow
  const d = curvePts.map((p, i) => `${i === 0 ? "M" : "L"}${f(p[0])} ${f(p[1])}`).join(" ");
  parts.push(`<path d="${d}" fill="none" stroke="${coral}" stroke-opacity=".3" stroke-width="22" stroke-linecap="round" filter="url(#hpBlur)" transform="translate(0 0)"/>`);
  parts.push(`<path d="${d}" fill="none" stroke="url(#hpLine)" stroke-width="11" stroke-linecap="round"/>`);

  // highlighted prediction point
  const hpT = 0.72, hx = curveX(hpT), hy = curveY(hpT);
  parts.push(`<line x1="${f(hx)}" y1="${f(hy)}" x2="${f(hx)}" y2="${plot.y + plot.h}" stroke="${coral}" stroke-width="2.5" stroke-dasharray="8 10"/>`);
  parts.push(`<line x1="${plot.x}" y1="${f(hy)}" x2="${f(hx)}" y2="${f(hy)}" stroke="${coral}" stroke-width="2.5" stroke-dasharray="8 10"/>`);
  parts.push(`<circle cx="${f(hx)}" cy="${f(hy)}" r="26" fill="${coral}"/>`);
  parts.push(`<circle cx="${f(hx)}" cy="${f(hy)}" r="11" fill="#fff6ec"/>`);
  parts.push(`<rect x="${f(hx + 34)}" y="${f(hy - 64)}" width="238" height="54" rx="6" fill="${ink}"/>`);
  parts.push(`<text x="${f(hx + 52)}" y="${f(hy - 29)}" ${monoSm} font-size="18" fill="#fff3e6">PREDICTED PRICE</text>`);
  // axis ticks
  for (let i = 0; i <= 8; i++) { const x = plot.x + (plot.w / 8) * i; parts.push(`<line x1="${f(x)}" y1="${plot.y + plot.h}" x2="${f(x)}" y2="${plot.y + plot.h + 12}" stroke="${ink}" stroke-width="2"/>`); }
  for (let j = 0; j <= 6; j++) { const y = plot.y + (plot.h / 6) * j; parts.push(`<line x1="${plot.x - 12}" y1="${f(y)}" x2="${plot.x}" y2="${f(y)}" stroke="${ink}" stroke-width="2"/>`); }
  parts.push(`<text x="${plot.x + plot.w}" y="${plot.y + plot.h + 52}" text-anchor="end" ${mono} font-size="21" fill="${ink}" opacity=".7">LOCATION · AREA · AMENITIES →</text>`);
  parts.push(`<text x="${plot.x - 26}" y="${plot.y + 6}" text-anchor="end" ${mono} font-size="21" fill="${ink}" opacity=".7" transform="rotate(-90 ${plot.x - 26} ${plot.y + 6})">PRICE</text>`);

  // right panel typography
  parts.push(`<text x="1080" y="856" font-family="'Segoe UI', 'Arial Black', Arial, sans-serif" font-weight="900" font-size="108" letter-spacing="-5" fill="#f3ede2">PRICE</text>`);
  parts.push(`<text x="1080" y="956" font-family="'Segoe UI', 'Arial Black', Arial, sans-serif" font-weight="900" font-size="108" letter-spacing="-5" fill="#f3ede2">PREDICT</text>`);
  parts.push(`<text x="1080" y="1018" ${monoSm} font-size="21" fill="#ffb694">FEATURES IN / ESTIMATE OUT</text>`);
  parts.push(`<line x1="1080" y1="1060" x2="1552" y2="1060" stroke="#f3ede2" stroke-opacity=".28"/>`);
  parts.push(`<text x="1080" y="1112" ${monoSm} font-size="19" fill="#f3ede2" opacity=".74">PYTHON · SCIKIT-LEARN · JUPYTER</text>`);

  // grain
  parts.push(`<rect width="${W}" height="${H}" filter="url(#hpGrain)" opacity=".14" style="mix-blend-mode:multiply"/>`);
  parts.push(`</g></svg>`);
  return parts.join("");
}

await writeFile(resolve(outDir, "bioverse-cover.svg"), bioverseCover(), "utf8");
await writeFile(resolve(outDir, "house-price-cover.svg"), housePriceCover(), "utf8");
console.log("[covers] generated bioverse-cover.svg and house-price-cover.svg");
