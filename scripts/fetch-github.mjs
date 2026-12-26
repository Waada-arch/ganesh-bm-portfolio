/**
 * Build-time GitHub sync.
 * Writes src/data/github-fallback.json — the snapshot the frontend uses when the secure
 * Netlify Function is unreachable (e.g. local `vite` dev without functions, or an outage).
 *
 * Usage: node scripts/fetch-github.mjs
 * Optional env: GITHUB_TOKEN (server-side only; never exposed to the client bundle)
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchEligibleProjects, GITHUB_USERNAME } from "../shared/github-core.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(root, "src/data/github-fallback.json");

const token = (process.env.GITHUB_TOKEN || "").trim();

try {
  const data = await fetchEligibleProjects({ username: GITHUB_USERNAME, token });
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`[github] synced ${data.count} eligible repositories (${data.featuredCount} featured, ${data.libraryCount} library) as ${token ? "authenticated" : "anonymous"} build`);
} catch (error) {
  console.warn(`[github] live sync failed (${error?.message || error}); keeping the previous snapshot in src/data/github-fallback.json`);
}
