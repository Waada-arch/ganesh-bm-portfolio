/**
 * Converts source screenshots in assets-src/ into optimised WebP files in public/projects/.
 * Run: npm run optimize:images
 */
import { mkdir, access, copyFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = (name) => resolve(root, "assets-src", name);
const out = (name) => resolve(root, "public/projects", name);

await mkdir(resolve(root, "public/projects"), { recursive: true });
await mkdir(resolve(root, "public/resume"), { recursive: true });

const jobs = [
  { from: "trafficsense-cover.jpg", to: "trafficsense-cover.webp", width: 1440, quality: 82 },
  { from: "trafficsense-dashboard.png", to: "trafficsense-dashboard.webp", width: 1100, quality: 80 },
  { from: "flying-villa-cover.jpg", to: "flying-villa-cover.webp", width: 1440, quality: 82 },
  { from: "flying-villa-interior.jpg", to: "flying-villa-interior.webp", width: 1280, quality: 80 },
  { from: "vehiclehub-cover.jpg", to: "vehiclehub-cover.webp", width: 1440, quality: 82 }
];

for (const job of jobs) {
  try {
    await access(src(job.from));
  } catch {
    console.warn(`[images] missing source assets-src/${job.from} — skipped`);
    continue;
  }
  const info = await sharp(src(job.from))
    .rotate()
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: job.quality, effort: 5 })
    .toFile(out(job.to));
  console.log(`[images] ${job.to} — ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
}

// Resume PDF for the "Download résumé" action (source kept outside the repo).
try {
  await access(resolve(root, "assets-src", "Ganesh_BM_Resume.pdf"));
  await copyFile(resolve(root, "assets-src", "Ganesh_BM_Resume.pdf"), resolve(root, "public/resume/Ganesh_BM_Resume.pdf"));
  console.log("[images] public/resume/Ganesh_BM_Resume.pdf copied");
} catch {
  console.warn("[images] résumé PDF source missing — skipped");
}
