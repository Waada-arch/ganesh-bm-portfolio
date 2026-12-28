/**
 * End-to-end smoke test for the 3D "Golden Hour Karnataka" clone at /.
 *
 *   npm run test:clone                       # serves ./dist locally with a stub API
 *   node scripts/clone-smoke.mjs --url https://ganeshbm-portfolio.netlify.app
 *   node scripts/clone-smoke.mjs --shots     # screenshots → .playwright-mcp/clone-*.png
 *
 * Covers: preloader → world, cinematic stripes, all six stops, wheel/keyboard/menu/route
 * navigation, tabs, project dialog, live GitHub library + fallback, copy email, menu and
 * credits overlays, sound toggle, responsive layouts, reduced motion, WebGL fallback,
 * /classic + ?classic=1, prerendered HTML, console/network health.
 */
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const args = process.argv.slice(2);
const argValue = (flag) => {
  const i = args.indexOf(flag);
  if (i === -1) return null;
  const next = args[i + 1];
  return next && !next.startsWith("--") ? next : "";
};
const liveUrlArg = argValue("--url");
const shotsDir = args.includes("--shots") ? resolve(root, argValue("--shots") || ".playwright-mcp") : null;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

async function findBrowser() {
  const explicit = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const candidates = [];
  if (explicit) candidates.push(explicit);
  for (const cache of [process.env.PLAYWRIGHT_BROWSERS_PATH, join(process.env.LOCALAPPDATA || "", "ms-playwright"), join(process.env.HOME || "", ".cache", "ms-playwright")].filter(Boolean)) {
    if (!existsSync(cache)) continue;
    const { readdir } = await import("node:fs/promises");
    const entries = await readdir(cache).catch(() => []);
    for (const dir of entries.filter((n) => n.startsWith("chromium-")).sort().reverse()) {
      candidates.push(join(cache, dir, "chrome-win64", "chrome.exe"), join(cache, dir, "chrome-linux", "chrome"), join(cache, dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
    }
  }
  candidates.push(
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  );
  return candidates.find((candidate) => candidate && existsSync(candidate)) || null;
}

/* ---------- local server ---------- */

let localServer = null;
let apiCalls = 0;

async function startLocalServer() {
  const fallbackJson = await readFile(resolve(root, "src/data/github-fallback.json"), "utf8");
  localServer = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (url.pathname === "/api/github-projects") {
        apiCalls += 1;
        await new Promise((r) => setTimeout(r, 160));
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        res.end(fallbackJson);
        return;
      }
      const safePath = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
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
      res.writeHead(200, { "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  await new Promise((resolveListen) => localServer.listen(0, "127.0.0.1", resolveListen));
  return `http://127.0.0.1:${localServer.address().port}/`;
}

/* ---------- harness ---------- */

let passed = 0;
let failed = 0;
const failures = [];
function check(name, pass, detail = "") {
  if (pass) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    failures.push({ name, detail });
    console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}
async function step(name, fn) {
  try {
    await fn();
  } catch (error) {
    check(name, false, `threw: ${String(error?.message || error).split("\n")[0]}`);
  }
}
function watchPage(page, bucket) {
  page.on("pageerror", (error) => bucket.pageErrors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") bucket.consoleErrors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    const failure = request.failure()?.errorText || "failed";
    if (failure.includes("ERR_ABORTED") || failure.includes("NS_BINDING_ABORTED")) return;
    bucket.failedRequests.push(`${request.method()} ${request.url().replace(/^https?:\/\/[^/]+/, "")} (${failure})`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) bucket.badResponses.push(`${response.status()} ${response.url().replace(/^https?:\/\/[^/]+/, "")}`);
  });
  page.on("request", (request) => {
    if (request.url().includes("sebastien-lempens")) bucket.foreignAssets.push(request.url());
  });
}
const bucket = () => ({ pageErrors: [], consoleErrors: [], failedRequests: [], badResponses: [], foreignAssets: [] });

const EXPECTED_REPOS = [
  "traffic-signal-analyzer-with-3d-design",
  "flying-villa",
  "bio_verse",
  "VehicleHub-Smart-Vehicle-and-Driver-Management-Platform",
  "house_Predicting"
];
const EXPECTED_DEMOS = ["trafficsense-ai-lime.vercel.app", "flying-villa-vehiclehub.netlify.app", "bio-verse-293.netlify.app"];
const STOP_IDS = ["home", "about", "craft", "record", "work", "contact"];

async function waitSettled(page, stopId, timeout = 12000) {
  await page.waitForSelector(`.clone-panel[data-stop="${stopId}"]`, { timeout });
}
async function gotoStop(page, stopId, timeout = 12000) {
  await waitSettled(page, stopId, timeout);
  await page.waitForTimeout(260);
}

/* ---------- main ---------- */

async function run() {
  if (!existsSync(join(dist, "index.html")) && !liveUrlArg) throw new Error("dist/index.html not found — run `npm run build` first or pass --url.");
  const baseUrl = liveUrlArg ? `${liveUrlArg.replace(/\/+$/, "")}/` : await startLocalServer();
  const origin = new URL(baseUrl).origin;
  console.log(`\nClone smoke test → ${baseUrl}${shotsDir ? `  (screenshots → ${shotsDir})` : ""}\n`);
  const executablePath = await findBrowser();
  if (!executablePath) throw new Error("No Chromium binary found.");
  if (shotsDir) await mkdir(shotsDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]
  });

  try {
    /* ================= 1. Preloader → world on a first visit ================= */
    console.log("1. Preloader → world");
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin }).catch(() => {});
    const page = await context.newPage();
    const b = bucket();
    watchPage(page, b);
    const apiRequests = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/github-projects")) apiRequests.push(request.url());
    });

    // Record the START button lifecycle from the very first DOM mutation so the
    // "disabled while loading" assertion cannot race a fast live network.
    await page.addInitScript(() => {
      window.__preStart = { seen: false, initialDisabled: null, everDisabled: false, enabledAfterDisabled: false };
      const inspect = () => {
        const btn = document.querySelector(".preloader__start");
        if (!btn) return;
        if (!window.__preStart.seen) {
          window.__preStart.seen = true;
          window.__preStart.initialDisabled = btn.disabled;
        }
        if (btn.disabled) window.__preStart.everDisabled = true;
        else if (window.__preStart.everDisabled) window.__preStart.enabledAfterDisabled = true;
      };
      // Init scripts run before <html> exists, so observe the Document node itself.
      const observer = new MutationObserver(inspect);
      observer.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "class"] });
      document.addEventListener("DOMContentLoaded", inspect, { once: true });
    });
    await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    check("Clone mode is flagged on <html>", (await page.evaluate(() => document.documentElement.dataset.mode)) === "clone");
    check("Preloader appears on a first visit", await page.waitForSelector(".preloader", { timeout: 15000 }).then(() => true).catch(() => false));
    const preEarly = await page.evaluate(() => ({
      startDisabled: window.__preStart?.initialDisabled ?? document.querySelector(".preloader__start")?.disabled,
      lifecycle: window.__preStart,
      badges: document.querySelectorAll(".preloader__proof-item").length,
      marquee: document.querySelectorAll(".preloader__marquee-item").length,
      rider: Boolean(document.querySelector(".scooter-svg"))
    }));
    check("Preloader shows the original scooter-rider illustration", preEarly.rider);
    check("Proof badges are truthful (5 items) + landmark marquee renders", preEarly.badges === 5 && preEarly.marquee >= 7, JSON.stringify(preEarly));
    check("START is disabled while loading", preEarly.startDisabled === true && preEarly.lifecycle?.everDisabled === true, JSON.stringify(preEarly.lifecycle));
    await page.waitForSelector(".preloader.is-ready", { timeout: 15000 });
    const ready = await page.evaluate(() => ({
      counter: document.querySelector(".preloader__counter")?.textContent?.trim(),
      disabled: document.querySelector(".preloader__start")?.disabled,
      label: document.querySelector(".preloader__start")?.textContent?.trim(),
      status: document.querySelector(".preloader__status")?.textContent?.trim()
    }));
    check("Counter reaches 100 and START unlocks", ready.counter === "100" && ready.disabled === false && ready.label === "START", JSON.stringify(ready));
    check("Preloader announces the ready status", /ready when you are/i.test(ready.status || ""), ready.status || "");
    await page.mouse.move(8, 8);
    await page.waitForTimeout(900);
    const preLook = await page.evaluate(() => {
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const c = getComputedStyle(el);
        return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, bg: c.backgroundColor, opacity: Number(c.opacity) };
      };
      const proof = box(".preloader__proof");
      return {
        bg: getComputedStyle(document.querySelector(".preloader")).backgroundColor,
        start: box(".preloader__start"),
        marquee: box(".preloader__marquee"),
        proof,
        loader: box(".preloader__loader"),
        hint: document.querySelector(".preloader__hint")?.textContent?.replace(/\s+/g, " ").trim() || "",
        overlay: getComputedStyle(document.querySelector(".preloader"), "::before").content,
        proofBorder: getComputedStyle(document.querySelector(".preloader__bottom")).borderTopWidth,
        vw: window.innerWidth
      };
    });
    check(
      "Preloader ready stage mirrors the reference layout (flat grey, centred 360×52 mauve START, marquee flush above, proof strip centred)",
      preLook.bg === "rgb(228, 228, 228)" &&
        Math.abs(preLook.start.w - 360) <= 6 &&
        Math.abs(preLook.start.h - 52) <= 2 &&
        preLook.start.bg === "rgb(139, 112, 130)" &&
        preLook.marquee.b <= preLook.start.t + 2 &&
        preLook.proof && Math.abs((preLook.proof.l + preLook.proof.r) / 2 - preLook.vw / 2) <= 3 &&
        preLook.loader.opacity < 0.1 &&
        preLook.overlay === "none" &&
        preLook.proofBorder === "0px" &&
        /For the best experience/.test(preLook.hint) && /Turn your sound on/.test(preLook.hint),
      JSON.stringify(preLook)
    );
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-preloader.png") });
    await page.locator(".preloader__start").click();
    await page.waitForFunction(() => document.querySelector(".clone-app")?.getAttribute("data-phase") === "world", null, { timeout: 15000 });
    await gotoStop(page, "home", 15000);
    await page.waitForTimeout(700);
    check("Preloader unmounts after START", (await page.locator(".preloader").count()) === 0);

    const homeState = await page.evaluate(() => {
      const canvas = document.querySelector(".clone-world canvas");
      const rect = canvas?.getBoundingClientRect();
      const route = [...document.querySelectorAll(".clone-route__btn")];
      return {
        canvas: Boolean(canvas && rect && rect.width > 800 && rect.height > 600),
        routes: route.length,
        activeRoute: route.findIndex((btn) => btn.classList.contains("is-active")),
        locator: document.querySelector(".clone-locator__text strong")?.textContent?.trim(),
        soundPressed: document.querySelector(".clone-rail__sound")?.getAttribute("aria-pressed"),
        menuExpanded: document.querySelector("#clone-menu-toggle")?.getAttribute("aria-expanded"),
        scrollVisible: Boolean(document.querySelector(".clone-scroll.is-visible")),
        stripeVisible: document.querySelector(".cinematic-stripe")?.classList.contains("is-visible"),
        stripeKicker: document.querySelector(".cinematic-stripe__kicker")?.textContent?.trim(),
        panelTitle: document.querySelector(".clone-panel--home #clone-stop-title")?.textContent?.trim(),
        docScrollY: window.scrollY,
        bodyOverflowX: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check("WebGL canvas mounts full-viewport", homeState.canvas);
    check("Top bar: 4 route emblems, locator and sound/menu rail", homeState.routes === 4 && homeState.activeRoute === 0 && /01 \/ 06 · Home/.test(homeState.locator || "") && homeState.soundPressed === "true" && homeState.menuExpanded === "false", JSON.stringify(homeState));
    check("Home panel + scroll pill are visible, page itself does not scroll", /Ganesh BM/.test(homeState.panelTitle || "") && homeState.scrollVisible && homeState.docScrollY === 0 && homeState.bodyOverflowX <= 0, JSON.stringify(homeState));
    check("Cinematic title plays on arrival at Home", homeState.stripeVisible && /Bengaluru/.test(homeState.stripeKicker || ""), JSON.stringify({ v: homeState.stripeVisible, k: homeState.stripeKicker }));

    const homeLook = await page.evaluate(() => {
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height };
      };
      const stripe = document.querySelector(".cinematic-stripe");
      const stripeBox = box(".cinematic-stripe");
      const sub = stripe?.querySelector(".cinematic-stripe__sub");
      return {
        menu: box("#clone-menu-toggle"),
        sound: box(".clone-rail__sound"),
        railDir: getComputedStyle(document.querySelector(".clone-rail")).flexDirection,
        railBg: getComputedStyle(document.querySelector(".clone-rail")).backgroundColor,
        stripeTitle: (stripe?.querySelector(".cinematic-stripe__title")?.textContent || "").replace(/\u00a0/g, " ").trim(),
        stripeCenter: stripeBox ? (stripeBox.l + stripeBox.r) / 2 : null,
        subJustify: sub ? getComputedStyle(sub).justifyContent : "",
        panel: box(".clone-panel--home"),
        vw: window.innerWidth,
        vh: window.innerHeight
      };
    });
    check(
      "Top-right rail stacks menu above sound as a vertical white icon stack",
      homeLook.menu && homeLook.sound && homeLook.railDir === "column" && homeLook.menu.b <= homeLook.sound.t + 1 && homeLook.menu.r > homeLook.vw - 90 && homeLook.railBg === "rgba(0, 0, 0, 0)",
      JSON.stringify({ menu: homeLook.menu, sound: homeLook.sound, dir: homeLook.railDir })
    );
    check(
      "Home landing is a centred title lockup with a slim bottom dock (no giant side card)",
      /GANESH BM/i.test(homeLook.stripeTitle) &&
        Math.abs(homeLook.stripeCenter - homeLook.vw / 2) <= 3 &&
        homeLook.subJustify === "center" &&
        homeLook.panel && homeLook.panel.h < 140 && homeLook.panel.t > homeLook.vh * 0.7,
      JSON.stringify({ title: homeLook.stripeTitle, center: homeLook.stripeCenter, vw: homeLook.vw, panel: homeLook.panel, sub: homeLook.subJustify })
    );

    // Soundtrack: "Better Day" by penguinmusic loops once START is pressed with sound on.
    const music = await page.evaluate(() => {
      const el = document.querySelector("#clone-music");
      if (!el) return { missing: true, canPlayMp3: new Audio().canPlayType("audio/mpeg") };
      return {
        canPlayMp3: new Audio().canPlayType("audio/mpeg"),
        src: el.getAttribute("src") || "",
        loop: el.loop,
        paused: el.paused,
        volume: Number(el.volume.toFixed(3)),
        currentTime: el.currentTime,
        readyState: el.readyState,
        duration: Number.isFinite(el.duration) ? Math.round(el.duration) : null
      };
    });
    check(
      "Soundtrack plays 'Better Day' on loop after START (local file, 90 s)",
      !music.missing &&
        /\/clone\/audio\/better-day\.mp3$/.test(music.src) &&
        music.loop === true &&
        (music.canPlayMp3
          ? music.paused === false && music.volume > 0.3 && music.currentTime > 0.2 && (music.duration === null || (music.duration >= 85 && music.duration <= 95))
          : true),
      JSON.stringify(music)
    );

    const audit = await page.evaluate(() => {
      const accName = (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim();
      const jsonLd = document.querySelector('script[type="application/ld+json"]')?.textContent || "";
      let jsonLdValid = false;
      try {
        const parsed = JSON.parse(jsonLd);
        jsonLdValid = parsed["@type"] === "Person" && parsed.name === "Ganesh BM";
      } catch {
        jsonLdValid = false;
      }
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
        ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "",
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
        jsonLdValid,
        unnamedButtons: [...document.querySelectorAll("button")].filter((el) => !accName(el)).map((el) => el.className).slice(0, 4),
        unnamedLinks: [...document.querySelectorAll("a[href]")].filter((el) => !accName(el)).map((el) => el.getAttribute("href")).slice(0, 4),
        missingAlt: [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).length,
        blankTargets: [...document.querySelectorAll('a[target="_blank"]')].filter((a) => !/noopener/.test(a.getAttribute("rel") || "")).map((a) => a.getAttribute("href")),
        fonts: [
          document.fonts.check('16px "Syne Variable"'),
          document.fonts.check('16px "Space Grotesk Variable"'),
          document.fonts.check('16px "JetBrains Mono Variable"'),
          document.fonts.check('italic 16px "Instrument Serif"'),
          document.fonts.check('16px "Zen Dots"')
        ],
        fontsStatus: document.fonts.status
      };
    });
    check("Title, description, canonical, OG image and Person JSON-LD are intact", /Ganesh BM/.test(audit.title) && /AI\/ML Engineer/.test(audit.title) && audit.description.length > 100 && audit.ogImage.startsWith("https://") && audit.canonical.startsWith("https://") && audit.jsonLdValid, JSON.stringify({ t: audit.title, og: audit.ogImage, c: audit.canonical, ld: audit.jsonLdValid }));
    check("Every button and link on the home stop has an accessible name", audit.unnamedButtons.length === 0 && audit.unnamedLinks.length === 0, JSON.stringify({ b: audit.unnamedButtons, a: audit.unnamedLinks }));
    check("No image is missing alt text", audit.missingAlt === 0, String(audit.missingAlt));
    check("Every target=_blank link keeps rel=noopener", audit.blankTargets.length === 0, audit.blankTargets.join(", "));
    check("All five self-hosted font families are loaded (incl. Zen Dots)", audit.fonts.every(Boolean) && audit.fontsStatus === "loaded", JSON.stringify(audit.fonts));
    check("Home panel links to résumé, GitHub and selected work", await page.evaluate(() => {
      const home = document.querySelector(".clone-panel--home");
      return Boolean(home?.querySelector('a[href="/resume/Ganesh_BM_Resume.pdf"]') && home?.querySelector('a[href="https://github.com/Waada-arch"]') && [...home.querySelectorAll("button")].some((btn) => /View selected work/.test(btn.textContent || "")));
    }));
    check("GitHub API is requested by the clone on load", apiRequests.length >= 1, String(apiRequests.length));
    await page.waitForTimeout(2600);
    await page.waitForTimeout(1300);
    check(
      "Home title lockup persists on Home (other stops use one-shot cinematic titles)",
      await page.evaluate(() => Boolean(document.querySelector(".cinematic-stripe.is-visible")) && /GANESH/i.test(document.querySelector(".cinematic-stripe__title")?.textContent || ""))
    );
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-home.png") });

    /* ================= 2. Journey: wheel, keyboard, next/prev, tabs ================= */
    console.log("\n2. Journey through all six stops");
    const stripeReport = async (label) => {
      await page.waitForTimeout(280);
      return page.evaluate(() => {
        const stripe = document.querySelector(".cinematic-stripe");
        const lines = [...document.querySelectorAll(".cinematic-stripe__title")];
        return {
          visible: Boolean(stripe?.classList.contains("is-visible")),
          kicker: stripe?.querySelector(".cinematic-stripe__kicker")?.textContent?.trim() || "",
          sub: stripe?.querySelector(".cinematic-stripe__sub")?.textContent?.trim() || "",
          lines: lines.map((el) => ({ text: (el.textContent || "").replace(/\u00a0/g, " ").trim(), sw: el.scrollWidth, cw: el.clientWidth }))
        };
      });
    };

    // Wheel → About
    await page.mouse.move(620, 520);
    await page.mouse.wheel(0, 320);
    await gotoStop(page, "about");
    const aboutStripe = await stripeReport("about");
    check("Wheel travels to About and the panel unlocks after the journey settles", /02 \/ 06 · About/.test(await page.locator(".clone-locator__text strong").textContent()), await page.locator(".clone-locator__text strong").textContent());
    check("Cinematic stripe for About is visible and no title line overflows", aboutStripe.visible && /Cubbon Garden/.test(aboutStripe.kicker) && aboutStripe.lines.length === 3 && aboutStripe.lines.every((l) => l.sw <= l.cw + 1), JSON.stringify(aboutStripe));
    check("About panel shows bio, facts and values", await page.evaluate(() => Boolean(document.querySelector(".clone-panel--about .clone-about__copy") && document.querySelectorAll(".clone-panel--about .clone-facts > div").length === 4 && document.querySelectorAll(".clone-panel--about .clone-values li").length === 4)));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-about.png") });

    // Wheel → Craft
    await page.waitForTimeout(150);
    await page.mouse.wheel(0, 320);
    await gotoStop(page, "craft");
    const craftStripe = await stripeReport("craft");
    check("Wheel continues to Craft with a fitted cinematic stripe", craftStripe.visible && /Tech corridor/.test(craftStripe.kicker) && craftStripe.lines.every((l) => l.sw <= l.cw + 1), JSON.stringify(craftStripe));
    check("Craft opens on Skills with 9 expandable skill groups", (await page.locator(".clone-skill").count()) === 9 && (await page.locator(".clone-tab.is-active").textContent()) === "Skills");
    await page.locator("#clone-craft-tab-aiml").click();
    await page.waitForTimeout(150);
    check("AI & ML tab renders focus cards and toolkit", (await page.locator(".clone-panel--craft #clone-stop-title").textContent())?.includes("Machine Learning") && (await page.locator(".clone-aiml__card").count()) >= 3 && (await page.locator("#clone-craft-panel").textContent())?.includes("Working toolkit"));
    await page.locator("#clone-craft-tab-agents").click();
    await page.waitForTimeout(150);
    const loopBefore = await page.locator(".clone-loop__detail h4").textContent();
    await page.locator(".clone-loop__node").nth(2).click();
    const loopAfter = await page.locator(".clone-loop__detail h4").textContent();
    const loopPaused = await page.locator(".clone-loop__play").getAttribute("aria-pressed");
    check("AI Agents tab renders the 5-phase loop and node clicks update the detail", (await page.locator(".clone-loop__node").count()) === 5 && loopBefore !== loopAfter && loopPaused === "false", `${loopBefore} → ${loopAfter} / ${loopPaused}`);
    await page.locator("#clone-craft-tab-agents").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(120);
    check("Craft tabs support arrow-key navigation (wraps to Skills)", (await page.locator(".clone-tab.is-active").textContent()) === "Skills" && (await page.evaluate(() => document.activeElement?.id)) === "clone-craft-tab-skills");
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-craft.png") });

    // Next button → Record
    await page.locator(".clone-panel__step--next").click();
    await gotoStop(page, "record");
    const recStripe = await stripeReport("record");
    check("Next button travels to the Track record stop (Mysuru)", /04 \/ 06 · Track record/.test(await page.locator(".clone-locator__text strong").textContent()) && /Mysuru/.test(await page.locator(".clone-locator__text small").textContent()), await page.locator(".clone-locator__text strong").textContent());
    check("Record stripe reads 'Built in / the real world' and fits", recStripe.visible && recStripe.lines[0]?.text === "Built in" && recStripe.lines[1]?.text === "the real world" && recStripe.lines.every((l) => l.sw <= l.cw + 1), JSON.stringify(recStripe));
    check("Experience tab lists 3 roles straight from the résumé", (await page.locator(".clone-job").count()) === 3 && (await page.locator(".clone-timeline").textContent())?.includes("Mindful Automation"));
    await page.locator("#clone-record-tab-education").click();
    await page.waitForTimeout(150);
    const edu = await page.evaluate(() => ({
      title: document.querySelector(".clone-panel--record #clone-stop-title")?.textContent || "",
      degrees: document.querySelectorAll(".clone-degree").length,
      certs: [...document.querySelectorAll(".clone-certs h3")].map((h) => h.textContent),
      text: document.querySelector("#clone-record-panel")?.textContent || ""
    }));
    check("Education tab shows both degrees, certifications and achievements", edu.degrees === 2 && edu.certs.includes("Certifications") && edu.certs.includes("Achievements") && /MCA/.test(edu.text) && /8\.69/.test(edu.text), JSON.stringify({ d: edu.degrees, c: edu.certs }));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-record.png") });

    // Next → Work
    await page.locator(".clone-panel__step--next").click();
    await gotoStop(page, "work");
    const workStripe = await stripeReport("work");
    check("Work stripe reads 'Selected / work' and fits", workStripe.visible && workStripe.lines[0]?.text === "Selected" && workStripe.lines[1]?.text === "work" && workStripe.lines.every((l) => l.sw <= l.cw + 1), JSON.stringify(workStripe));
    check("Work opens on Featured Projects with 3 case studies", (await page.locator(".clone-feature").count()) === 3 && (await page.locator("#clone-work-tab-featured").getAttribute("aria-selected")) === "true");

    const featuredLinks = await page.evaluate(() =>
      [...document.querySelectorAll(".clone-feature a[href^='http']")].map((a) => a.getAttribute("href") || "")
    );
    check("Featured cards link live demos for TrafficSense, Flying Villa and BioVerse", EXPECTED_DEMOS.every((demo) => featuredLinks.some((href) => href.includes(demo))), featuredLinks.join(" "));

    // Case-study dialog
    await page.locator(".clone-feature__media").first().click();
    await page.waitForSelector("dialog.clone-dialog[open]", { timeout: 4000 });
    await page.waitForFunction(() => {
      const img = document.querySelector(".clone-dialog__hero img");
      return Boolean(img && img.complete && img.naturalWidth > 0);
    }, null, { timeout: 6000 }).catch(() => {});
    const dlg = await page.evaluate(() => ({
      title: document.querySelector("#clone-dialog-title")?.textContent || "",
      galleryImgs: document.querySelectorAll(".clone-dialog__gallery img").length,
      heroOk: (() => { const img = document.querySelector(".clone-dialog__hero img"); return Boolean(img && img.complete && img.naturalWidth > 0); })(),
      demo: Boolean(document.querySelector('.clone-dialog__actions a[href*="trafficsense-ai-lime.vercel.app"]')),
      repo: Boolean(document.querySelector('.clone-dialog__actions a[href*="github.com/Waada-arch/"]'))
    }));
    check("Case-study dialog opens for TrafficSense AI with hero, highlights, demo + repo links", /TrafficSense AI/.test(dlg.title) && dlg.heroOk && dlg.galleryImgs >= 1 && dlg.demo && dlg.repo, JSON.stringify(dlg));
    await page.waitForFunction(() => [...document.querySelectorAll(".clone-dialog__gallery img")].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 6000 }).catch(() => {});
    check("Dialog gallery images load", await page.evaluate(() => [...document.querySelectorAll(".clone-dialog__gallery img")].every((img) => img.complete && img.naturalWidth > 0)));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.clone-dialog[open]"), null, { timeout: 3000 });
    await page.waitForTimeout(200);
    check("Escape closes the case study and focus returns to its opener", await page.evaluate(() => document.activeElement?.classList.contains("clone-feature__media")), await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName));

    // GitHub Library tab
    await page.locator("#clone-work-tab-github").click();
    await page.waitForSelector(".clone-gh__dot.is-live", { timeout: 12000 });
    await page.waitForFunction(() => !document.querySelector(".clone-gh__refresh")?.disabled, null, { timeout: 12000 });
    await page.waitForTimeout(400);
    const gh = await page.evaluate(() => {
      const lib = document.querySelector(".clone-gh");
      return {
        status: document.querySelector(".clone-gh__status")?.textContent?.trim() || "",
        cards: document.querySelectorAll(".clone-gh-card").length,
        cta: Boolean(document.querySelector(".clone-gh-cta")),
        filters: document.querySelectorAll(".clone-gh__filter").length,
        repoLinks: [...document.querySelectorAll('a[href^="https://github.com/Waada-arch/"]')].map((a) => a.getAttribute("href") || ""),
        text: lib?.textContent || ""
      };
    });
    check("GitHub Library reports live sync and renders 2 library cards + profile CTA", /Live from GitHub/.test(gh.status) && gh.cards === 2 && gh.cta, JSON.stringify({ s: gh.status, c: gh.cards, cta: gh.cta }));
    check("GitHub Library links the 2 non-featured repos and VehicleHub's live demo", gh.repoLinks.some((href) => href.includes("/Waada-arch/VehicleHub-")) && gh.repoLinks.some((href) => href.includes("/Waada-arch/house_Predicting")) && !gh.repoLinks.some((href) => /\/Waada-arch\/v\/?$/i.test(href)), gh.repoLinks.join(" "));
    check("All 5 eligible repositories are linked across Featured + Library; /v is excluded", EXPECTED_REPOS.every((name) => [...gh.repoLinks, ...featuredLinks].some((href) => href.includes(`/Waada-arch/${name}`))), [...featuredLinks, ...gh.repoLinks].join(" "));
    await page.waitForFunction(() => {
      const imgs = [...document.querySelectorAll(".clone-gh-card img")];
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }, null, { timeout: 8000 }).catch(() => {});
    check("Library cards load their preview images", await page.evaluate(() => {
      const imgs = [...document.querySelectorAll(".clone-gh-card img")];
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-github.png") });

    const filterCount = await page.locator(".clone-gh__filter").count();
    check("Language filter pills render (All + at least one language)", filterCount >= 2, String(filterCount));
    if (filterCount >= 2) {
      const langBtn = page.locator(".clone-gh__filter").nth(1);
      const langText = (await langBtn.textContent()) || "";
      const langTotal = Number(langText.match(/(\d+)\s*$/)?.[1] || "0");
      await langBtn.click();
      await page.waitForTimeout(200);
      const fState = await page.evaluate(() => ({
        cards: document.querySelectorAll(".clone-gh-card").length,
        pressed: [...document.querySelectorAll(".clone-gh__filter")].filter((x) => x.getAttribute("aria-pressed") === "true").length,
        cta: Boolean(document.querySelector(".clone-gh-cta"))
      }));
      check(`Language filter "${langText.trim()}" narrows the library and keeps the CTA`, fState.cards === langTotal && fState.pressed === 1 && fState.cta, JSON.stringify(fState));
      await page.locator(".clone-gh__filter").first().click();
      await page.waitForTimeout(200);
      check("'All' restores both library cards", (await page.locator(".clone-gh-card").count()) === 2);
    }
    const callsBefore = apiRequests.length;
    const refreshResponse = page.waitForResponse((r) => r.url().includes("/api/github-projects") && /refresh=/.test(r.url()), { timeout: 10000 }).catch(() => null);
    await page.locator(".clone-gh__refresh").click();
    const refreshed = await refreshResponse;
    check("Refresh button requests fresh GitHub data from the API", Boolean(refreshed && refreshed.ok() && apiRequests.length > callsBefore), refreshed ? String(refreshed.status()) : "no response");
    await page.waitForSelector(".clone-gh__dot.is-live", { timeout: 12000 });
    await page.waitForFunction(() => !document.querySelector(".clone-gh__refresh")?.disabled, null, { timeout: 12000 });

    const linksAudit = await page.evaluate(() => ({
      allTargets: [...document.querySelectorAll('a[target="_blank"]')].map((a) => ({ href: a.getAttribute("href") || "", rel: a.getAttribute("rel") || "" })),
      resumeHref: [...document.querySelectorAll('a[href="/resume/Ganesh_BM_Resume.pdf"]')].length
    }));
    check("No target=_blank link misses rel=noopener after browsing Work", linksAudit.allTargets.every((l) => /noopener/.test(l.rel)), linksAudit.allTargets.filter((l) => !/noopener/.test(l.rel)).map((l) => l.href).join(", "));

    // Next → Contact
    await page.locator(".clone-panel__step--next").click();
    await gotoStop(page, "contact");
    const contactStripe = await stripeReport("contact");
    check("Contact stop is a Mysuru rooftop at dusk with fitted stripe", /06 \/ 06 · Contact/.test(await page.locator(".clone-locator__text strong").textContent()) && /Rooftop at dusk/.test(contactStripe.kicker) && contactStripe.lines.every((l) => l.sw <= l.cw + 1), JSON.stringify(contactStripe));
    check("Contact panel shows email, phone, LinkedIn, GitHub, résumé and base", await page.evaluate(() => {
      const p = document.querySelector(".clone-panel--contact");
      return Boolean(p?.querySelector('a[href="mailto:ganeshagbm24@gmail.com"]') && p?.querySelector('a[href^="tel:"]') && p?.querySelector('a[href*="linkedin.com/in/ganeshgbm"]') && p?.querySelector('a[href="https://github.com/Waada-arch"]') && p?.querySelector('a[href="/resume/Ganesh_BM_Resume.pdf"]') && /Karnataka/.test(p?.textContent || ""));
    }));
    const copyBtn = page.locator(".clone-panel--contact button.clone-btn--primary");
    await copyBtn.click();
    const copied = await page.waitForFunction(() => /Copied!/.test(document.querySelector(".clone-panel--contact button.clone-btn--primary")?.textContent || ""), null, { timeout: 3000 }).then(() => true).catch(() => false);
    let clip = "";
    try {
      clip = await page.evaluate(() => navigator.clipboard.readText());
    } catch (error) {
      clip = `unreadable: ${String(error?.message || error)}`;
    }
    const liveMsg = await page.locator(".clone-contact__live").textContent();
    check("Copy email copies ganeshagbm24@gmail.com and announces it", copied && clip === "ganeshagbm24@gmail.com" && /copied to clipboard/i.test(liveMsg || ""), `${copied} · ${clip} · ${liveMsg}`);
    await page.waitForFunction(() => /Copy email/.test(document.querySelector(".clone-panel--contact button.clone-btn--primary")?.textContent || ""), null, { timeout: 5000 }).catch(() => {});
    check("Copy button resets after a short delay", /Copy email/.test((await copyBtn.textContent()) || ""));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-contact.png") });

    const resumeStatus = await page.evaluate(async () => {
      const res = await fetch("/resume/Ganesh_BM_Resume.pdf", { method: "HEAD" });
      return { ok: res.ok, type: res.headers.get("content-type") };
    });
    check("Résumé PDF is served", resumeStatus.ok, JSON.stringify(resumeStatus));

    /* ================= 3. Overlays, navigation shortcuts, sound ================= */
    console.log("\n3. Menu, credits, route emblems and keyboard");
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu", { timeout: 3000 });
    const menuState = await page.evaluate(() => ({
      role: document.querySelector(".clone-menu")?.getAttribute("role"),
      links: document.querySelectorAll(".clone-menu__link").length,
      focusInside: Boolean(document.querySelector(".clone-menu")?.contains(document.activeElement)),
      expanded: document.querySelector("#clone-menu-toggle")?.getAttribute("aria-expanded")
    }));
    check("Menu overlay opens with 10 section links, focus inside and aria-expanded", menuState.role === "dialog" && menuState.links === 10 && menuState.focusInside && menuState.expanded === "true", JSON.stringify(menuState));
    // Wheel must not travel while the menu is open.
    await page.mouse.move(40, 500);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(350);
    const menuWheel = await page.evaluate(() => ({
      menuOpen: Boolean(document.querySelector(".clone-menu")),
      locator: document.querySelector(".clone-locator__text strong")?.textContent?.trim() || "",
      panelHiddenFromA11y: Boolean(document.querySelector(".clone-panel")) ? document.querySelector(".clone-panel").closest("[inert], [aria-hidden='true']") !== null : true
    }));
    check("Wheel is ignored while the menu overlay is open", menuWheel.menuOpen && menuWheel.locator.includes("Contact"), JSON.stringify(menuWheel));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".clone-menu"), null, { timeout: 3000 });
    await page.waitForTimeout(200);
    check("Escape closes the menu and restores focus to the menu button", await page.evaluate(() => document.activeElement?.id === "clone-menu-toggle"));
    if (shotsDir) {
      await page.locator("#clone-menu-toggle").click();
      await page.waitForSelector(".clone-menu");
      await page.waitForTimeout(500);
      await page.screenshot({ path: join(shotsDir, "clone-1440-menu.png") });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".clone-menu"));
    }

    // Menu → AI Agent Development
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu");
    await page.locator(".clone-menu__link", { hasText: "AI Agent Development" }).click();
    await gotoStop(page, "craft", 12000);
    check("Menu link 'AI Agent Development' lands on Craft → AI Agents", (await page.locator(".clone-tab.is-active").textContent()) === "AI Agents" && (await page.locator(".clone-loop").count()) === 1 && /03 \/ 06 · Craft/.test(await page.locator(".clone-locator__text strong").textContent()), await page.locator(".clone-tab.is-active").textContent());

    // Menu → Education
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu");
    await page.locator(".clone-menu__link", { hasText: "Education" }).click();
    await gotoStop(page, "record", 12000);
    check("Menu link 'Education' lands on Track record → Education", (await page.locator(".clone-tab.is-active").textContent()) === "Education" && (await page.locator(".clone-degree").count()) === 2);

    // Menu → GitHub Projects
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu");
    await page.locator(".clone-menu__link", { hasText: "GitHub Projects" }).click();
    await waitSettled(page, "work", 12000);
    await page.waitForSelector(".clone-gh__dot.is-live", { timeout: 12000 });
    check("Menu link 'GitHub Projects' lands on Work → GitHub Library (live)", (await page.locator("#clone-work-tab-github").getAttribute("aria-selected")) === "true" && (await page.locator(".clone-gh-card").count()) === 2);

    // Route emblems → Bengaluru (Home) and Craft
    await page.locator(".clone-route__btn").nth(0).click();
    await gotoStop(page, "home", 12000);
    check("Route emblem 1 returns to Home", /01 \/ 06 · Home/.test(await page.locator(".clone-locator__text strong").textContent()));
    await page.locator(".clone-route__btn").nth(1).click();
    await gotoStop(page, "craft", 12000);
    check("Route emblem 2 travels to Craft", /03 \/ 06 · Craft/.test(await page.locator(".clone-locator__text strong").textContent()));

    // Keyboard travel (focus on the scene, not a control)
    await page.locator(".clone-world canvas").click({ position: { x: 120, y: 620 } }).catch(() => {});
    await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
    await page.waitForTimeout(150);
    await page.keyboard.press("ArrowUp");
    await gotoStop(page, "about", 12000);
    check("ArrowUp travels back one stop to About", /02 \/ 06 · About/.test(await page.locator(".clone-locator__text strong").textContent()));
    await page.waitForTimeout(150);
    await page.keyboard.press("ArrowDown");
    await gotoStop(page, "craft", 12000);
    check("ArrowDown travels forward one stop to Craft", /03 \/ 06 · Craft/.test(await page.locator(".clone-locator__text strong").textContent()));

    // Credits overlay
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu");
    await page.locator(".clone-menu__toggles .clone-pill", { hasText: "Credits" }).click();
    await page.waitForSelector(".clone-credits", { timeout: 3000 });
    const credits = await page.evaluate(() => ({
      title: document.querySelector("#clone-credits-title")?.textContent || "",
      text: document.querySelector(".clone-credits__scroll")?.textContent || "",
      classic: Boolean(document.querySelector('.clone-credits a[href="/classic"]')),
      focusInside: Boolean(document.querySelector(".clone-credits")?.contains(document.activeElement))
    }));
    check("Credits panel opens with licences, attribution and focus inside", /Credits/.test(credits.title) && /three\.js/.test(credits.text) && /Fontsource/.test(credits.text) && /Web Audio API/.test(credits.text) && /Better Day/.test(credits.text) && /penguinmusic/.test(credits.text) && /better-day\.mp3/.test(credits.text) && /No third-party portfolio assets/.test(credits.text) && /Blender MCP/.test(credits.text) && credits.classic && credits.focusInside, JSON.stringify({ title: credits.title, classic: credits.classic, focus: credits.focusInside }));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-1440-credits.png") });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".clone-credits"), null, { timeout: 3000 });
    check("Escape closes Credits and focus returns to the menu button", await page.evaluate(() => document.activeElement?.id === "clone-menu-toggle"), await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName));

    // Sound toggle
    const soundBefore = await page.locator(".clone-rail__sound").getAttribute("aria-pressed");
    await page.locator(".clone-rail__sound").click();
    const soundAfter = await page.locator(".clone-rail__sound").getAttribute("aria-pressed");
    await page.waitForTimeout(700);
    const musicMuted = await page.evaluate(() => {
      const el = document.querySelector("#clone-music");
      return el ? { paused: el.paused, volume: Number(el.volume.toFixed(3)) } : null;
    });
    await page.locator(".clone-rail__sound").click();
    await page.waitForTimeout(1100);
    const soundBack = await page.locator(".clone-rail__sound").getAttribute("aria-pressed");
    const musicBack = await page.evaluate(() => {
      const el = document.querySelector("#clone-music");
      return el ? { paused: el.paused, volume: Number(el.volume.toFixed(3)), canPlayMp3: new Audio().canPlayType("audio/mpeg") } : null;
    });
    check("Sound toggle flips aria-pressed off and back on", soundBefore === "true" && soundAfter === "false" && soundBack === "true", `${soundBefore} → ${soundAfter} → ${soundBack}`);
    check(
      "Muting fades and pauses the soundtrack; unmuting resumes it without restarting the page",
      musicMuted && musicBack &&
        (musicBack.canPlayMp3
          ? musicMuted.paused === true && musicMuted.volume < 0.05 && musicBack.paused === false && musicBack.volume > 0.3
          : musicMuted.volume === 0),
      JSON.stringify({ muted: musicMuted, back: musicBack })
    );

    // Scroll pill → About
    await page.locator(".clone-route__btn").nth(0).click();
    await gotoStop(page, "home", 12000);
    await page.waitForSelector(".clone-scroll.is-visible", { timeout: 3000 });
    await page.locator(".clone-scroll").click();
    await gotoStop(page, "about", 12000);
    check("Scroll pill on Home advances to About", /02 \/ 06 · About/.test(await page.locator(".clone-locator__text strong").textContent()));

    check("No asset is loaded from sebastien-lempens and no stray errors occurred", b.foreignAssets.length === 0 && b.pageErrors.length === 0 && b.consoleErrors.length === 0, JSON.stringify({ f: b.foreignAssets, p: b.pageErrors.slice(0, 2), c: b.consoleErrors.slice(0, 3) }));

    /* ================= 4. Responsive ================= */
    console.log("\n4. Responsive layouts");
    await page.locator(".clone-route__btn").nth(0).click();
    await gotoStop(page, "home", 12000);
    for (const vp of [{ width: 1440, height: 1000 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(650);
      const layout = await page.evaluate(() => {
        const box = (sel) => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r ? { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null; };
        const loser = [...document.querySelectorAll(".clone-panel, .clone-topbar, .clone-locator, .clone-rail, .clone-route, .clone-scroll, .clone-panel *")].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > window.innerWidth + 1;
        }).slice(0, 3).map((el) => `${el.tagName}.${String(el.className).split(" ")[0]}:${Math.round(el.getBoundingClientRect().right)}`);
        return {
          sw: document.documentElement.scrollWidth,
          iw: window.innerWidth,
          ih: window.innerHeight,
          panel: box(".clone-panel"),
          route: box(".clone-route"),
          scroll: box(".clone-scroll"),
          locator: box(".clone-locator"),
          rail: box(".clone-rail"),
          loser
        };
      });
      const panel = layout.panel;
      const inside = panel && panel.l >= -1 && panel.r <= layout.iw + 1 && panel.t >= 0 && panel.b <= layout.ih + 1;
      check(`No horizontal overflow at ${vp.width}px (topbar, panel, route all fit)`, layout.sw <= layout.iw && layout.loser.length === 0 && inside, JSON.stringify({ sw: layout.sw, iw: layout.iw, panel, loser: layout.loser }));
      check(`Route emblems and top bar controls stay on-screen and clear of the panel at ${vp.width}px`, layout.route && layout.route.l >= 0 && layout.route.r <= layout.iw && layout.locator && layout.rail && layout.locator.r <= layout.rail.l && layout.route.b <= panel.t + 1, JSON.stringify({ route: layout.route, locator: layout.locator, rail: layout.rail, panelTop: panel?.t }));
      if (vp.width === 390) check("Scroll pill sits above the route emblems on mobile", layout.scroll && layout.scroll.b <= layout.route.t + 1, JSON.stringify({ scroll: layout.scroll, route: layout.route }));
      if (shotsDir) await page.screenshot({ path: join(shotsDir, `clone-${vp.width}-home.png`) });
    }

    // Mobile journey: menu + touch swipe + menu overlay fits.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    await page.locator("#clone-menu-toggle").click();
    await page.waitForSelector(".clone-menu");
    await page.waitForTimeout(350);
    const mobMenu = await page.evaluate(() => {
      const links = [...document.querySelectorAll(".clone-menu__link")].map((el) => el.getBoundingClientRect());
      const body = document.querySelector(".clone-menu__body");
      return {
        sw: body?.scrollWidth || 0,
        cw: body?.clientWidth || 0,
        linksInside: links.every((r) => r.left >= -1 && r.right <= window.innerWidth + 1),
        panelRight: document.querySelector(".clone-menu__panel")?.getBoundingClientRect().right
      };
    });
    check("Mobile menu fits 390px and every link stays inside the viewport", mobMenu.sw <= mobMenu.cw + 1 && mobMenu.linksInside && mobMenu.panelRight <= 391, JSON.stringify(mobMenu));
    if (shotsDir) await page.screenshot({ path: join(shotsDir, "clone-390-menu.png") });
    await page.locator(".clone-menu__link", { hasText: "Work Experience" }).click();
    await gotoStop(page, "record", 12000);
    check("Mobile menu link navigates to Track record", (await page.locator(".clone-tab.is-active").textContent()) === "Experience" && (await page.locator(".clone-panel--record").count()) === 1);
    const mobPanel = await page.evaluate(() => ({ sw: document.querySelector(".clone-panel")?.scrollWidth || 0, cw: document.querySelector(".clone-panel")?.clientWidth || 0 }));
    check("Mobile panel content does not overflow its sheet", mobPanel.sw <= mobPanel.cw + 1, JSON.stringify(mobPanel));
    if (shotsDir) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(shotsDir, "clone-390-record.png") });
    }
    // touch swipe back to Craft
    await page.locator(".clone-route__btn").nth(1).click();
    await gotoStop(page, "craft", 12000);
    await page.evaluate(() => {
      const target = document.querySelector(".clone-world");
      if (!target) return;
      const mk = (type, y) => {
        const touch = new Touch({ identifier: 1, target, clientX: 190, clientY: y });
        target.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [touch], changedTouches: [touch] }));
      };
      mk("touchstart", 320);
      mk("touchend", 120);
    });
    await gotoStop(page, "record", 12000);
    check("Touch swipe (up) advances the journey on mobile", /04 \/ 06 · Track record/.test(await page.locator(".clone-locator__text strong").textContent()));

    b.badResponses = b.badResponses.filter((r) => !/\/api\/github-projects/.test(r));
    check("Desktop + mobile journey has no page errors", b.pageErrors.length === 0, b.pageErrors.slice(0, 2).join(" | "));
    check("Desktop + mobile journey has no console errors", b.consoleErrors.length === 0, b.consoleErrors.slice(0, 3).join(" | "));
    check("Desktop + mobile journey has no failed requests", b.failedRequests.length === 0, b.failedRequests.slice(0, 3).join(" | "));
    check("Desktop + mobile journey has no 4xx/5xx responses", b.badResponses.length === 0, b.badResponses.slice(0, 3).join(" | "));
    await context.close();

    /* ================= 5. Reduced motion ================= */
    console.log("\n5. Reduced motion");
    {
      const rmContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
      const rmPage = await rmContext.newPage();
      const rb = bucket();
      watchPage(rmPage, rb);
      await rmPage.goto(`${baseUrl}?quality=low`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await waitSettled(rmPage, "home", 15000);
      const rm = await rmPage.evaluate(() => ({
        pre: Boolean(document.querySelector(".preloader")),
        stripeVisible: document.querySelector(".cinematic-stripe")?.classList.contains("is-visible"),
        phase: document.querySelector(".clone-app")?.getAttribute("data-phase"),
        quality: document.querySelector(".clone-wipe")?.getAttribute("data-quality"),
        scrollPill: Boolean(document.querySelector(".clone-scroll.is-visible"))
      }));
      check("Reduced motion skips the preloader and lands on Home immediately", !rm.pre && rm.phase === "world" && rm.scrollPill, JSON.stringify(rm));
      check("Cinematic stripe is visible without motion", rm.stripeVisible && rm.quality === "low", JSON.stringify(rm));
      await rmPage.locator("#clone-menu-toggle").click();
      await rmPage.waitForSelector(".clone-menu");
      await rmPage.locator(".clone-menu__link", { hasText: "AI Agent Development" }).click();
      await waitSettled(rmPage, "craft", 4000);
      const rmAgents = await rmPage.evaluate(() => ({
        active: document.querySelector(".clone-tab.is-active")?.textContent,
        nodes: document.querySelectorAll(".clone-loop__node").length,
        playDisabled: document.querySelector(".clone-loop__play")?.disabled,
        playLabel: document.querySelector(".clone-loop__play")?.textContent?.trim(),
        detailBefore: document.querySelector(".clone-loop__detail h4")?.textContent || ""
      }));
      await rmPage.waitForTimeout(4600);
      const detailAfter = await rmPage.locator(".clone-loop__detail h4").textContent();
      check("Agent loop is manual under reduced motion (no autoplay)", rmAgents.active === "AI Agents" && rmAgents.nodes === 5 && rmAgents.playDisabled === true && /reduced motion/i.test(rmAgents.playLabel || "") && rmAgents.detailBefore === detailAfter, JSON.stringify({ ...rmAgents, detailAfter }));
      check("Reduced motion pass has no errors", rb.pageErrors.length === 0 && rb.consoleErrors.length === 0, [...rb.pageErrors, ...rb.consoleErrors].slice(0, 2).join(" | "));
      if (shotsDir) await rmPage.screenshot({ path: join(shotsDir, "clone-1440-reduced-agents.png") });
      await rmContext.close();
    }

    /* ================= 6. GitHub API failure → cached snapshot ================= */
    console.log("\n6. GitHub API fallback");
    {
      const fbContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
      const fbPage = await fbContext.newPage();
      const fbBucket = bucket();
      watchPage(fbPage, fbBucket);
      let aborts = 0;
      await fbPage.route("**/api/github-projects*", async (route) => {
        aborts += 1;
        await route.abort("failed");
      });
      await fbPage.goto(`${baseUrl}?quality=low`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await waitSettled(fbPage, "home", 15000);
      await fbPage.locator("#clone-menu-toggle").click();
      await fbPage.waitForSelector(".clone-menu");
      await fbPage.locator(".clone-menu__link", { hasText: "GitHub Projects" }).click();
      await waitSettled(fbPage, "work", 5000);
      await fbPage.waitForSelector(".clone-gh__dot.is-fallback", { timeout: 9000 });
      const fb = await fbPage.evaluate(() => ({
        status: document.querySelector(".clone-gh__status")?.textContent?.trim() || "",
        notice: document.querySelector(".clone-gh__notice")?.textContent?.trim() || "",
        cards: document.querySelectorAll(".clone-gh-card").length,
        cta: Boolean(document.querySelector(".clone-gh-cta"))
      }));
      check("API failure shows the cached-snapshot notice and status", /Cached snapshot/i.test(fb.status) && /Showing the last synced snapshot/i.test(fb.notice), JSON.stringify({ s: fb.status, n: fb.notice }));
      check("Cached snapshot still renders 2 library cards + CTA", fb.cards === 2 && fb.cta, JSON.stringify({ c: fb.cards, cta: fb.cta }));
      await fbPage.locator(".clone-gh__retry").click();
      await fbPage.waitForTimeout(600);
      check("'Try again' retries the API and stays in fallback on failure", aborts >= 2 && (await fbPage.locator(".clone-gh__dot.is-fallback").count()) === 1, `attempts: ${aborts}`);
      await fbContext.close();
    }

    /* ================= 7. No WebGL → full static text version ================= */
    console.log("\n7. No-WebGL static fallback");
    {
      const sfContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      await sfContext.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function patched(type, ...args) {
          if (String(type).startsWith("webgl")) return null;
          return original.call(this, type, ...args);
        };
      });
      const sfPage = await sfContext.newPage();
      const sb = bucket();
      watchPage(sfPage, sb);
      await sfPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      await sfPage.waitForSelector(".static-fallback", { timeout: 15000 });
      await sfPage.waitForTimeout(500);
      const sf = await sfPage.evaluate(() => ({
        notice: document.querySelector(".sf__notice")?.textContent || "",
        sections: ["about", "skills", "ai-ml", "ai-agents", "experience", "work", "github", "education", "contact"].map((id) => [id, Boolean(document.getElementById(id))]),
        features: document.querySelectorAll(".sf__project").length,
        ghCards: document.querySelectorAll(".sf__gh-card").length,
        classic: Boolean(document.querySelector('.sf a[href="/classic"]')),
        classicHref: document.querySelector(".sf__classic")?.getAttribute("href"),
        text: document.querySelector(".sf")?.textContent || "",
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        h1: document.querySelectorAll("h1").length,
        missingAlt: [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).length,
        unnamed: [...document.querySelectorAll("a[href], button")].filter((el) => !((el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim())).length
      }));
      check("No-WebGL shows the static fallback with an explanatory notice", /needs WebGL/.test(sf.notice || "") && sf.classic && sf.classicHref === "/classic", sf.notice || "");
      check("Static fallback contains every résumé section", sf.sections.every(([, ok]) => ok), sf.sections.filter(([, ok]) => !ok).map(([id]) => id).join(", "));
      check("Static fallback lists 3 featured projects + 2 GitHub library repos", sf.features === 3 && sf.ghCards === 2, JSON.stringify({ f: sf.features, g: sf.ghCards }));
      check("Static fallback keeps key facts: title, e-mail, roles, degrees, projects", ["Ganesh", "Creative AI/ML Engineer", "TrafficSense AI", "Flying AI Learning Villa", "Bioverse Nexus", "ganeshagbm24@gmail.com", "Mindful Automation", "Visvesvaraya Technological University", "GitHub Projects"].every((t) => sf.text.includes(t)), "");
      check("Static fallback has one h1, alt text, named controls and no horizontal overflow", sf.h1 === 1 && sf.missingAlt === 0 && sf.unnamed === 0 && sf.sw <= sf.iw, JSON.stringify({ h1: sf.h1, alt: sf.missingAlt, unnamed: sf.unnamed, sw: sf.sw, iw: sf.iw }));
      const titleFit = await sfPage.evaluate(() => {
        const el = document.querySelector(".sf__hero-title");
        return { sw: el?.scrollWidth || 0, cw: el?.clientWidth || 0 };
      });
      check("Static fallback hero title 'GANESH BM' fits inside the page", titleFit.sw <= titleFit.cw + 1, JSON.stringify(titleFit));
      const primaryContrast = await sfPage.evaluate(() => {
        const el = document.querySelector(".sf__hero .sf__btn--primary");
        return el ? getComputedStyle(el).color : "";
      });
      check("Static fallback primary button keeps cream text on its dark fill", /255,\s*244,\s*232/.test(primaryContrast), primaryContrast);
      check("Static fallback pass has no page errors", sb.pageErrors.length === 0 && sb.consoleErrors.filter((m) => !/Failed to execute 'getContext'|WebGL/i.test(m)).length === 0, [...sb.pageErrors, ...sb.consoleErrors].slice(0, 2).join(" | "));
      if (shotsDir) {
        await sfPage.screenshot({ path: join(shotsDir, "clone-1440-static.png") });
        await sfPage.setViewportSize({ width: 390, height: 844 });
        await sfPage.waitForTimeout(300);
        check("Static fallback has no horizontal overflow at 390px", await sfPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
        if (shotsDir) await sfPage.screenshot({ path: join(shotsDir, "clone-390-static.png") });
      }
      await sfContext.close();
    }

    /* ================= 8. Classic route + prerendered HTML ================= */
    console.log("\n8. Classic fallback route & prerendered HTML");
    {
      const classicContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
      const classicPage = await classicContext.newPage();
      const cb = bucket();
      watchPage(classicPage, cb);
      await classicPage.goto(`${baseUrl}classic`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await classicPage.waitForSelector(".site-header.is-ready", { timeout: 10000 });
      await classicPage.waitForSelector(".gh__status-dot.is-live", { timeout: 15000, state: "attached" }).catch(() => {});
      const classic = await classicPage.evaluate(() => ({
        mode: document.documentElement.dataset.mode,
        preloader: Boolean(document.querySelector(".preloader")),
        features: document.querySelectorAll("#work .feature").length,
        ghLive: Boolean(document.querySelector(".gh__status-dot.is-live")),
        sections: document.querySelectorAll("main section[id]").length,
        cloneNodes: document.querySelectorAll(".clone-app, .sf").length
      }));
      check("/classic renders the original Warm Signal portfolio (not the clone)", classic.mode === "classic" && !classic.preloader && classic.features === 3 && classic.ghLive && classic.cloneNodes === 0, JSON.stringify(classic));
      await classicPage.goto(`${baseUrl}?classic=1`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await classicPage.waitForSelector(".site-header.is-ready", { timeout: 10000 });
      check("?classic=1 also opens the classic portfolio", (await classicPage.evaluate(() => document.documentElement.dataset.mode)) === "classic");
      check("Classic route has no page errors", cb.pageErrors.length === 0, cb.pageErrors.slice(0, 2).join(" | "));
      await classicContext.close();
    }
    {
      const html = await (await fetch(baseUrl)).text();
      const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      let ldOk = false;
      try {
        ldOk = JSON.parse(ld?.[1] || "{}")["@type"] === "Person";
      } catch {
        ldOk = false;
      }
      check("Prerendered HTML carries the full text fallback for crawlers", ["static-fallback", "Ganesh BM", "Creative AI/ML Engineer", "TrafficSense AI", "AI &amp; Machine Learning", "GitHub Projects", "Work Experience", "Bioverse Nexus", "Flying AI Learning Villa", "Education", "ganeshagbm24@gmail.com"].every((needle) => html.includes(needle)), "");
      check("Prerendered HTML keeps meta, canonical, JSON-LD and the scooter model reference", ldOk && html.includes('rel="canonical"') && html.includes("og-image.jpg") && /assets\/index-.*\.js/.test(html), "");
      const robots = await fetch(`${baseUrl}robots.txt`);
      const sitemap = await fetch(`${baseUrl}sitemap.xml`);
      check("robots.txt and sitemap.xml are served", robots.ok && sitemap.ok, `${robots.status}/${sitemap.status}`);
    }
  } finally {
    await browser.close();
    if (localServer) await new Promise((r) => localServer.close(r));
  }

  console.log(`\n${failed === 0 ? "ALL CHECKS PASSED" : "CHECKS FAILED"} — ${passed} passed, ${failed} failed`);
  if (failed) {
    console.log("\nFailures:");
    for (const f of failures) console.log(`  - ${f.name}${f.detail ? ` — ${f.detail}` : ""}`);
  }
  console.log("");
  if (failed) process.exitCode = 1;
}

run().catch((error) => {
  console.error("\nClone smoke test crashed:", error);
  process.exitCode = 1;
});
