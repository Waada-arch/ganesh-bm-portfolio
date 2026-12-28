/**
 * Post-build prerender.
 *
 * Serves the freshly built `dist/` locally, opens it in headless Chromium with reduced
 * motion (so nothing is hidden inside scroll-reveal animations), waits for the app to
 * settle and writes the resulting HTML back to `dist/index.html`. Crawlers and link
 * previews get the full semantic content; in the browser React mounts over it as usual.
 *
 * The step is best-effort: if no Chromium binary is available (for example on a minimal
 * CI image) it logs a warning and leaves the standard Vite build in place.
 */
import { createServer } from "node:http";
import { readFile, writeFile, stat, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const fallbackFile = resolve(root, "src/data/github-fallback.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

async function findBrowser() {
  const explicit = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const candidates = [];
  if (explicit) candidates.push(explicit);

  // Local Playwright cache (Windows / macOS / Linux)
  const cacheRoots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    join(process.env.LOCALAPPDATA || "", "ms-playwright"),
    join(homedir(), "AppData", "Local", "ms-playwright"),
    join(homedir(), ".cache", "ms-playwright"),
    join(homedir(), "Library", "Caches", "ms-playwright")
  ].filter(Boolean);

  for (const cache of cacheRoots) {
    if (!existsSync(cache)) continue;
    let entries = [];
    try {
      entries = await readdir(cache);
    } catch {
      continue;
    }
    const dirs = entries.filter((name) => name.startsWith("chromium-")).sort().reverse();
    for (const dir of dirs) {
      candidates.push(join(cache, dir, "chrome-win64", "chrome.exe"));
      candidates.push(join(cache, dir, "chrome-win", "chrome.exe"));
      candidates.push(join(cache, dir, "chrome-linux", "chrome"));
      candidates.push(join(cache, dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
    }
  }

  // System browsers
  candidates.push(
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  );

  for (const candidate of candidates) {
    if (candidate && existsSync(candidate)) return candidate;
  }
  return null;
}

async function main() {
  if (!existsSync(join(dist, "index.html"))) {
    console.warn("[prerender] dist/index.html not found — run vite build first. Skipping.");
    return;
  }

  const executablePath = await findBrowser();
  if (!executablePath) {
    console.warn("[prerender] No Chromium binary found — keeping the client-rendered build.");
    return;
  }

  const fallbackJson = await readFile(fallbackFile, "utf8");

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (url.pathname === "/api/github-projects") {
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        });
        res.end(fallbackJson);
        return;
      }

      const rawPath = decodeURIComponent(url.pathname);
      const safePath = normalize(rawPath).replace(/^([/\\])+/, "");
      let filePath = resolve(dist, safePath === "" ? "index.html" : safePath);
      if (!filePath.startsWith(dist + sep) && filePath !== dist) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }

      let info = null;
      try {
        info = await stat(filePath);
      } catch {
        info = null;
      }
      if (!info || !info.isFile) {
        if (extname(safePath)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        filePath = join(dist, "index.html");
      }

      const data = await readFile(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store"
      });
      res.end(data);
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });

  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/`;

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
      deviceScaleFactor: 1
    });
    const page = await context.newPage();

    // With WebGL disabled the clone renders its complete StaticFallback (the same snapshot
    // that doubles as the no-WebGL page), so crawlers get every résumé section as real HTML.
    // The classic /classic build uses the sessionStorage flag to skip its intro.
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("gbm-intro-seen", "1");
      } catch {
        /* ignore */
      }
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function patched(type, ...args) {
        if (String(type).startsWith("webgl")) return null;
        return original.call(this, type, ...args);
      };
    });

    const consoleErrors = [];
    page.on("pageerror", (error) => consoleErrors.push(String(error)));

    await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForSelector(".sf", { timeout: 10000 }).catch(() => {});
    await page.waitForSelector(".sf #work", { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(350);

    const html = await page.content();
    const content = html.startsWith("<!DOCTYPE html>") || html.startsWith("<!doctype html>") ? html : `<!DOCTYPE html>\n${html}`;

    const checks = [
      "static-fallback",
      "Ganesh BM",
      "TrafficSense AI",
      "AI &amp; Machine Learning",
      "GitHub Projects",
      "Education",
      "Work Experience",
      "Bioverse Nexus",
      "Flying AI Learning Villa",
      "ganeshagbm24@gmail.com"
    ];
    const missing = checks.filter((needle) => !content.includes(needle));
    if (missing.length) {
      console.warn(`[prerender] Some expected text was not found (${missing.join(", ")}); keeping generated file anyway.`);
    }

    await writeFile(join(dist, "index.html"), content, "utf8");
    console.log(
      `[prerender] wrote dist/index.html (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB) with browser ${executablePath.split(/[\\/]/).pop()}${consoleErrors.length ? ` · ${consoleErrors.length} page error(s)` : ""}`
    );
    if (consoleErrors.length) console.warn("[prerender] page errors:", consoleErrors.slice(0, 3));
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

main().catch((error) => {
  console.warn(`[prerender] skipped after an unexpected error: ${error?.message || error}`);
  process.exitCode = 0;
});
