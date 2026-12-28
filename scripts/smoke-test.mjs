/**
 * End-to-end smoke test for the Ganesh BM portfolio.
 *
 *   npm run test:e2e                       # serves ./dist locally with a stub /api/github-projects
 *   node scripts/smoke-test.mjs --url https://ganeshbm-portfolio.netlify.app
 *   node scripts/smoke-test.mjs --shots    # additionally writes screenshots to .playwright-mcp/
 *
 * Checks the intro sequence, all sections, GitHub library + live function, filters,
 * refresh, case-study dialogs, copy-email, menu focus handling, deep links, reduced
 * motion, console/network health and layout overflow at 375 / 768 / 1024 / 1440 px.
 */
import { createServer } from "node:http";
import { readFile, stat, readdir, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const args = process.argv.slice(2);

function argValue(flag) {
  const i = args.indexOf(flag);
  if (i === -1) return null;
  const next = args[i + 1];
  return next && !next.startsWith("--") ? next : "";
}

const liveUrlArg = argValue("--url");
const shotsArg = args.includes("--shots") ? (argValue("--shots") || ".playwright-mcp") : null;
const shotsDir = shotsArg ? resolve(root, shotsArg) : null;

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
    for (const dir of entries.filter((n) => n.startsWith("chromium-")).sort().reverse()) {
      candidates.push(join(cache, dir, "chrome-win64", "chrome.exe"));
      candidates.push(join(cache, dir, "chrome-win", "chrome.exe"));
      candidates.push(join(cache, dir, "chrome-linux", "chrome"));
      candidates.push(join(cache, dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
    }
  }

  candidates.push(
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  );
  return candidates.find((candidate) => candidate && existsSync(candidate)) || null;
}

/* ---------- Local server (static dist + stub API) ---------- */

let localServer = null;
let localApiCalls = 0;

async function startLocalServer() {
  const fallbackJson = await readFile(resolve(root, "src/data/github-fallback.json"), "utf8");
  localServer = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (url.pathname === "/api/github-projects") {
        localApiCalls += 1;
        // Simulate a little network latency so loading states are exercised.
        await new Promise((r) => setTimeout(r, 180));
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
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

  await new Promise((resolveListen) => localServer.listen(0, "127.0.0.1", resolveListen));
  return `http://127.0.0.1:${localServer.address().port}/`;
}

/* ---------- Tiny test harness ---------- */

const results = [];
let failed = 0;
let passed = 0;

function check(name, pass, detail = "") {
  if (pass) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    results.push({ name, detail });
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
    // Aborted requests are expected in the deliberate fallback test.
    if (failure.includes("ERR_ABORTED") || failure.includes("NS_BINDING_ABORTED")) return;
    bucket.failedRequests.push(`${request.method()} ${request.url().replace(/^https?:\/\/[^/]+/, "")} (${failure})`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      bucket.badResponses.push(`${response.status()} ${response.url().replace(/^https?:\/\/[^/]+/, "")}`);
    }
  });
}

const EXPECTED_SECTIONS = ["top", "about", "skills", "ai-ml", "ai-agents", "experience", "work", "github", "education", "contact"];
const EXPECTED_REPOS = [
  "traffic-signal-analyzer-with-3d-design",
  "flying-villa",
  "bio_verse",
  "VehicleHub-Smart-Vehicle-and-Driver-Management-Platform",
  "house_Predicting"
];
const EXPECTED_DEMOS = ["trafficsense-ai-lime.vercel.app", "flying-villa-vehiclehub.netlify.app", "bio-verse-293.netlify.app"];

async function waitForLiveGitHub(page) {
  await page.waitForSelector(".gh__status-dot.is-live", { timeout: 15000, state: "attached" });
  await page.waitForFunction(() => !document.querySelector(".gh__refresh")?.disabled, null, { timeout: 15000 });
}

async function scrollThroughSections(page) {
  for (const id of EXPECTED_SECTIONS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(220);
  }
}

async function run() {
  if (!existsSync(join(dist, "index.html")) && !liveUrlArg) {
    throw new Error("dist/index.html not found — run `npm run build` first or pass --url.");
  }
  // The original "Warm Signal" portfolio now lives behind /classic; every selector below
  // still targets it, so the regression suite navigates to that route.
  const baseUrl = liveUrlArg ? `${liveUrlArg.replace(/\/+$/, "")}/classic` : `${await startLocalServer()}classic`;
  const origin = new URL(baseUrl).origin;
  const isLocal = !liveUrlArg;
  console.log(`\nSmoke test (classic /classic) → ${baseUrl}${shotsDir ? `  (screenshots → ${shotsDir})` : ""}\n`);

  const executablePath = await findBrowser();
  if (!executablePath) throw new Error("No Chromium binary found. Set CHROME_PATH or install Chrome/Chromium.");
  if (shotsDir) await mkdir(shotsDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
  });

  try {
    /* ============================================================
       1. Intro ceremony on a first visit
       ============================================================ */
    console.log("1. Intro ceremony");
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const page = await context.newPage();
      const bucket = { pageErrors: [], consoleErrors: [], failedRequests: [], badResponses: [] };
      watchPage(page, bucket);
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
      const preloaderAppeared = await page
        .waitForSelector(".preloader", { timeout: 6000 })
        .then(() => true)
        .catch(() => false);
      check("Preloader plays on a first visit", preloaderAppeared);
      const headerHiddenDuringIntro = await page.evaluate(
        () => !document.querySelector(".site-header")?.classList.contains("is-ready")
      );
      check("Header stays hidden while the intro curtain plays", headerHiddenDuringIntro);
      check("Page scroll is locked during the intro", await page.evaluate(() => document.body.classList.contains("is-loading")));

      const introFinished = await page
        .waitForSelector(".site-header.is-ready", { timeout: 12000 })
        .then(() => true)
        .catch(() => false);
      check("Intro completes and reveals the header", introFinished);
      const introState = await page.evaluate(() => ({
        preloader: Boolean(document.querySelector(".preloader")),
        loading: document.body.classList.contains("is-loading"),
        seen: sessionStorage.getItem("gbm-intro-seen")
      }));
      check(
        "Preloader unmounts, scroll unlocks, session flag is stored",
        !introState.preloader && !introState.loading && introState.seen === "1",
        JSON.stringify(introState)
      );
      check("No page errors during intro", bucket.pageErrors.length === 0, bucket.pageErrors.slice(0, 2).join(" | "));
      check("No console errors during intro", bucket.consoleErrors.length === 0, bucket.consoleErrors.slice(0, 2).join(" | "));
      await context.close();
    }

    /* ============================================================
       2. Main desktop pass
       ============================================================ */
    console.log("\n2. Content, live GitHub library & interactions");
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      colorScheme: "light",
      reducedMotion: "no-preference"
    });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin }).catch(() => {});
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem("gbm-intro-seen", "1");
      } catch {
        /* ignore */
      }
    });
    const page = await context.newPage();
    const bucket = { pageErrors: [], consoleErrors: [], failedRequests: [], badResponses: [] };
    watchPage(page, bucket);
    const apiRequests = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/github-projects")) apiRequests.push(request.url());
    });

    await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForSelector(".site-header.is-ready", { timeout: 10000 });
    await waitForLiveGitHub(page);
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(700);

    const audit = await page.evaluate((expectedIds) => {
      const idsOnPage = [...document.querySelectorAll("[id]")].map((el) => el.id);
      const duplicateIds = [...new Set(idsOnPage.filter((id, i) => idsOnPage.indexOf(id) !== i))];
      const badAnchors = [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute("href") || "")
        .filter((href) => href.length > 1 && href !== "#" && !document.getElementById(decodeURIComponent(href.slice(1))));
      const accName = (el) =>
        (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim();
      const unnamedButtons = [...document.querySelectorAll("button")].filter((b) => !accName(b)).length;
      const unnamedLinks = [...document.querySelectorAll("a[href]")].filter((a) => !accName(a)).length;
      const missingAlt = [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).length;
      const h1Count = document.querySelectorAll("h1").length;
      const jsonLd = document.querySelector('script[type="application/ld+json"]')?.textContent || "";
      let jsonLdValid = false;
      try {
        const parsed = JSON.parse(jsonLd);
        jsonLdValid = parsed["@type"] === "Person" && parsed.name === "Ganesh BM";
      } catch {
        jsonLdValid = false;
      }
      const sections = expectedIds.map((id) => [id, Boolean(document.getElementById(id))]);
      const heroStats = [...document.querySelectorAll(".hero__stats li")].map((li) => li.textContent || "");
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
        ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "",
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
        sections,
        duplicateIds,
        badAnchors: [...new Set(badAnchors)],
        unnamedButtons,
        unnamedLinks,
        missingAlt,
        h1Count,
        jsonLdValid,
        heroStats,
        counts: {
          menuLinks: document.querySelectorAll(".menu__link").length,
          featureCards: document.querySelectorAll(".feature").length,
          libraryCards: document.querySelectorAll(".gh-card:not(.gh-card--cta)").length,
          featureCta: document.querySelectorAll(".gh-card--cta").length,
          skills: document.querySelectorAll(".skill-row").length,
          jobs: document.querySelectorAll(".job").length,
          eduCards: document.querySelectorAll(".edu-card").length,
          loopNodes: document.querySelectorAll(".loop-node").length,
          pipelineSteps: document.querySelectorAll(".pipeline__step").length,
          credItems: document.querySelectorAll(".cred-item").length
        },
        fontChecks: [
          document.fonts.check('16px "Syne Variable"'),
          document.fonts.check('16px "Space Grotesk Variable"'),
          document.fonts.check('16px "JetBrains Mono Variable"'),
          document.fonts.check('italic 16px "Instrument Serif"')
        ],
        orb: Boolean(document.querySelector(".orb__canvas canvas, .orb__fallback--final")),
        ghStatus: document.querySelector(".gh__status")?.textContent || ""
      };
    }, EXPECTED_SECTIONS);

    check("Document title names Ganesh BM and his roles", /Ganesh BM/.test(audit.title) && /AI\/ML Engineer/.test(audit.title), audit.title);
    check("Meta description is present and specific", audit.description.length > 100 && /AI Agent Developer/.test(audit.description));
    check("Open Graph image + canonical are absolute", audit.ogImage.startsWith("https://") && audit.canonical.startsWith("https://"), `${audit.ogImage} · ${audit.canonical}`);
    check("Person JSON-LD parses", audit.jsonLdValid);
    check("All 10 required sections exist", audit.sections.every(([, ok]) => ok), audit.sections.filter(([, ok]) => !ok).map(([id]) => id).join(", "));
    check("No duplicate DOM ids", audit.duplicateIds.length === 0, audit.duplicateIds.join(", "));
    check("Every in-page anchor points to an existing section", audit.badAnchors.length === 0, audit.badAnchors.join(", "));
    check("Exactly one <h1>", audit.h1Count === 1, String(audit.h1Count));
    check("Every button has an accessible name", audit.unnamedButtons === 0, String(audit.unnamedButtons));
    check("Every link has an accessible name", audit.unnamedLinks === 0, String(audit.unnamedLinks));
    check("Every image has an alt attribute", audit.missingAlt === 0, String(audit.missingAlt));
    check("All four self-hosted font families are loaded", audit.fontChecks.every(Boolean), audit.fontChecks.join(", "));
    check("Hero orb renderer or static fallback is mounted", audit.orb);

    check("Counts: 10 menu links", audit.counts.menuLinks === 10, String(audit.counts.menuLinks));
    check("Counts: 3 featured case studies", audit.counts.featureCards === 3, String(audit.counts.featureCards));
    check("Counts: 2 GitHub library cards + CTA card", audit.counts.libraryCards === 2 && audit.counts.featureCta === 1, JSON.stringify(audit.counts));
    check("Counts: 9 skill groups", audit.counts.skills === 9, String(audit.counts.skills));
    check("Counts: 3 experience entries", audit.counts.jobs === 3, String(audit.counts.jobs));
    check("Counts: 2 education cards", audit.counts.eduCards === 2, String(audit.counts.eduCards));
    check("Counts: 5 interactive agent-loop phases", audit.counts.loopNodes === 5, String(audit.counts.loopNodes));
    check("Counts: 4 pipeline steps", audit.counts.pipelineSteps === 4, String(audit.counts.pipelineSteps));
    check("Hero stat shows 5 eligible GitHub projects", audit.heroStats.some((text) => /05/.test(text) && /eligible public projects/i.test(text)), audit.heroStats.join(" | "));
    check("GitHub section reports live data", /Live from GitHub/.test(audit.ghStatus), audit.ghStatus);

    const links = await page.evaluate(() => ({
      repoLinks: [...document.querySelectorAll('a[href^="https://github.com/Waada-arch/"]')].map((a) => a.getAttribute("href") || ""),
      demoLinks: [...document.querySelectorAll('a[href^="http"]')].map((a) => a.getAttribute("href") || ""),
      blankTargets: [...document.querySelectorAll('a[target="_blank"]')].map((a) => ({ href: a.getAttribute("href") || "", rel: a.getAttribute("rel") || "" })),
      emptyAnchors: [...document.querySelectorAll('a[href="#"], a[href=""]')].length
    }));
    check("Repo links exist for all 5 eligible projects", EXPECTED_REPOS.every((name) => links.repoLinks.some((href) => href.includes(`/Waada-arch/${name}`))), links.repoLinks.join(" "));
    check("Excluded repo /v is never linked", !links.repoLinks.some((href) => /\/Waada-arch\/v\/?$/i.test(href)));
    check("All 3 live demo / preview URLs are linked", EXPECTED_DEMOS.every((demo) => links.demoLinks.some((href) => href.includes(demo))));
    check("No empty placeholder anchors", links.emptyAnchors === 0, String(links.emptyAnchors));
    check("Every target=_blank link uses rel=noopener", links.blankTargets.every((link) => /noopener/.test(link.rel)), links.blankTargets.filter((l) => !/noopener/.test(l.rel)).map((l) => l.href).join(", "));

    const resumeStatus = await page.evaluate(async () => {
      const res = await fetch("/resume/Ganesh_BM_Resume.pdf", { method: "HEAD" });
      return { ok: res.ok, type: res.headers.get("content-type"), length: res.headers.get("content-length") };
    });
    check("Résumé PDF is served", resumeStatus.ok, JSON.stringify(resumeStatus));

    /* ---------- Images: scroll everything into view and verify decode ---------- */
    await scrollThroughSections(page);
    await page.waitForTimeout(700);
    const imgReport = await page.evaluate(() => {
      const images = [...document.querySelectorAll("img")];
      return {
        total: images.length,
        broken: images.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute("src")),
        galleryCount: document.querySelectorAll(".project-modal__gallery img").length
      };
    });
    check("All visible images load and decode", imgReport.total >= 5 && imgReport.broken.length === 0, `${imgReport.total} images; broken: ${imgReport.broken.join(", ")}`);

    /* ---------- Modal / case-study dialog ---------- */
    await page.locator("#work").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    const opener1 = page.locator(".feature").first().locator(".feature__title-btn");
    await opener1.click();
    await page.waitForSelector("dialog.project-modal[open]", { timeout: 4000 });
    await page.waitForFunction(() => {
      const img = document.querySelector(".project-modal__hero img");
      return Boolean(img && img.complete && img.naturalWidth > 0);
    }, null, { timeout: 5000 });
    const modal1 = await page.evaluate(() => ({
      title: document.querySelector("#project-modal-title")?.textContent || "",
      locked: document.documentElement.classList.contains("is-locked"),
      galleryImgs: document.querySelectorAll(".project-modal__gallery img").length,
      hasDemoLink: Boolean(document.querySelector('.project-modal__actions a[href*="trafficsense-ai-lime.vercel.app"]')),
      hasRepoLink: Boolean(document.querySelector('.project-modal__actions a[href*="github.com/Waada-arch/"]'))
    }));
    check("Case-study dialog opens with the right project", modal1.title.includes("TrafficSense AI"), modal1.title);
    check("Dialog contains highlights gallery, demo and repo links", modal1.galleryImgs >= 1 && modal1.hasDemoLink && modal1.hasRepoLink, JSON.stringify(modal1));
    check("Background scroll locks while the dialog is open", modal1.locked);
    await page.waitForFunction(() => [...document.querySelectorAll(".project-modal__gallery img")].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
    const galleryOk = await page.evaluate(() => [...document.querySelectorAll(".project-modal__gallery img")].every((img) => img.complete && img.naturalWidth > 0));
    check("Dialog gallery image loads", galleryOk);

    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.project-modal[open]"), null, { timeout: 3000 });
    await page.waitForTimeout(250);
    const afterClose1 = await page.evaluate(() => ({
      locked: document.documentElement.classList.contains("is-locked"),
      focusOnOpener: document.activeElement?.classList.contains("feature__title-btn") || false,
      modalTitle: document.querySelector("#project-modal-title")?.textContent || ""
    }));
    check("Escape closes the dialog and unlocks scroll", !afterClose1.locked);
    check("Focus returns to the case-study opener", afterClose1.focusOnOpener, `active: ${await page.evaluate(() => document.activeElement?.tagName + "." + document.activeElement?.className)}`);

    const media2 = page.locator(".feature").nth(1).locator(".feature__media");
    await media2.click();
    await page.waitForSelector("dialog.project-modal[open]", { timeout: 4000 });
    const modal2Title = await page.locator("#project-modal-title").textContent();
    check("Second case study opens from its cover", /Flying AI Learning Villa/.test(modal2Title || ""), modal2Title || "");
    await page.locator(".project-modal__close").click();
    await page.waitForFunction(() => !document.querySelector("dialog.project-modal[open]"), null, { timeout: 3000 });
    await page.waitForTimeout(250);
    check("Close button dismisses the dialog and unlocks scroll", await page.evaluate(() => !document.documentElement.classList.contains("is-locked")));
    const focusBack2 = await page.evaluate(() => document.activeElement?.classList.contains("feature__media") || false);
    check("Focus returns to the cover button", focusBack2);

    /* ---------- GitHub library controls ---------- */
    await page.locator("#github").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    const filterButtons = page.locator(".gh-filter");
    const filterCount = await filterButtons.count();
    check("Language filter pills render", filterCount >= 2, String(filterCount));
    if (filterCount >= 2) {
      const langButton = filterButtons.nth(1);
      const langText = (await langButton.textContent()) || "";
      const langTotal = Number(langText.match(/(\d+)\s*$/)?.[1] || "0");
      await langButton.click();
      await page.waitForTimeout(200);
      const filterState = await page.evaluate(() => ({
        cards: document.querySelectorAll(".gh-card:not(.gh-card--cta)").length,
        pressed: [...document.querySelectorAll(".gh-filter")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent?.trim()),
        ctaStillThere: Boolean(document.querySelector(".gh-card--cta"))
      }));
      check(`Language filter "${langText.trim()}" activates and narrows the library`, filterState.cards === langTotal && filterState.pressed.length === 1, JSON.stringify(filterState));
      check("CTA card remains visible while filtering", filterState.ctaStillThere);
      await filterButtons.first().click();
      await page.waitForTimeout(200);
      check("'All' filter restores every library card", (await page.locator(".gh-card:not(.gh-card--cta)").count()) === 2);
    }

    const requestsBefore = apiRequests.length;
    const refreshResponse = page
      .waitForResponse((response) => response.url().includes("/api/github-projects") && response.url().includes("refresh="), { timeout: 10000 })
      .catch(() => null);
    await page.locator(".gh__refresh").click();
    const refreshed = await refreshResponse;
    check("Refresh button requests fresh data from the API", Boolean(refreshed && refreshed.ok()), refreshed ? String(refreshed.status()) : "no response");
    await waitForLiveGitHub(page);
    check("Refresh issues a new network request", apiRequests.length > requestsBefore, `${requestsBefore} → ${apiRequests.length}`);
    check("Library still shows 2 projects after refresh", (await page.locator(".gh-card:not(.gh-card--cta)").count()) === 2);

    /* ---------- Copy email ---------- */
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.locator(".copy-btn").click();
    const copied = await page
      .waitForFunction(() => document.querySelector(".copy-btn")?.classList.contains("is-copied"), null, { timeout: 3000 })
      .then(() => true)
      .catch(() => false);
    check("Copy-email button shows copied state", copied);
    const copyState = await page.evaluate(() => ({
      status: document.querySelector(".contact__copy-status")?.textContent || "",
      buttonText: document.querySelector(".copy-btn")?.textContent || ""
    }));
    let clip = "";
    try {
      clip = await page.evaluate(() => navigator.clipboard.readText());
    } catch (error) {
      clip = `unreadable: ${String(error?.message || error)}`;
    }
    check("Clipboard contains the email address", clip === "ganeshagbm24@gmail.com", clip);
    check("Copy confirmation is announced via aria-live", /copied/i.test(copyState.status) && /Copied/.test(copyState.buttonText), JSON.stringify(copyState));
    await page.waitForTimeout(2350);
    check("Copy button resets after a short delay", await page.evaluate(() => !document.querySelector(".copy-btn")?.classList.contains("is-copied")));

    /* ---------- Menu overlay: focus, trap, Esc, anchor navigation ---------- */
    await page.locator("#top").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    await page.locator("#menu-toggle").click();
    await page.waitForSelector(".menu.is-open", { timeout: 3000 });
    await page.waitForTimeout(560);
    const menuOpen = await page.evaluate(() => ({
      expanded: document.querySelector("#menu-toggle")?.getAttribute("aria-expanded"),
      hidden: document.querySelector("#site-menu")?.getAttribute("aria-hidden"),
      locked: document.documentElement.classList.contains("is-locked"),
      focusInside: Boolean(document.querySelector("#site-menu")?.contains(document.activeElement)),
      focusClass: document.activeElement?.className || ""
    }));
    check("Menu overlay opens with ARIA + scroll lock", menuOpen.expanded === "true" && menuOpen.hidden === "false" && menuOpen.locked, JSON.stringify(menuOpen));
    check("Focus moves inside the menu", menuOpen.focusInside, menuOpen.focusClass);
    await page.keyboard.press("Shift+Tab");
    await page.waitForTimeout(120);
    check("Shift+Tab from the first control wraps inside the menu", await page.evaluate(() => Boolean(document.querySelector("#site-menu")?.contains(document.activeElement))));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".menu.is-open"), null, { timeout: 3000 });
    await page.waitForTimeout(250);
    const menuClosed = await page.evaluate(() => ({
      expanded: document.querySelector("#menu-toggle")?.getAttribute("aria-expanded"),
      locked: document.documentElement.classList.contains("is-locked"),
      focusId: document.activeElement?.id || ""
    }));
    check("Escape closes the menu, unlocks scroll and restores focus", menuClosed.expanded === "false" && !menuClosed.locked && menuClosed.focusId === "menu-toggle", JSON.stringify(menuClosed));

    await page.locator("#menu-toggle").click();
    await page.waitForSelector(".menu.is-open", { timeout: 3000 });
    await page.waitForTimeout(500);
    await page.locator('.menu__link[href="#education"]').click();
    await page.waitForFunction(() => !document.querySelector(".menu.is-open"), null, { timeout: 3000 });
    await page.waitForTimeout(1900);
    const anchorNav = await page.evaluate(() => {
      const section = document.getElementById("education");
      const rect = section?.getBoundingClientRect();
      return {
        hash: location.hash,
        top: rect ? Math.round(rect.top) : null,
        locked: document.documentElement.classList.contains("is-locked"),
        scrollY: Math.round(window.scrollY)
      };
    });
    check("Menu link closes the overlay, unlocks scroll and navigates", anchorNav.hash === "#education" && !anchorNav.locked && anchorNav.scrollY > 200, JSON.stringify(anchorNav));
    check("Anchor target lands just below the fixed header", anchorNav.top !== null && Math.abs(anchorNav.top - 64) < 120, String(anchorNav.top));

    /* ---------- Responsive overflow checks + screenshots ---------- */
    console.log("\n3. Responsive layouts");
    const viewports = [
      { width: 1440, height: 1000 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 375, height: 812 }
    ];
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      const layout = await page.evaluate(() => {
        const visible = (selector) => {
          const el = document.querySelector(selector);
          if (!el) return false;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
        };
        const title = document.querySelector(".hero__title")?.getBoundingClientRect();
        const toggle = document.querySelector("#menu-toggle")?.getBoundingClientRect();
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          navVisible: visible(".site-header__nav"),
          menuVisible: visible("#menu-toggle"),
          headerCtaVisible: visible(".header-cta"),
          brandVisible: visible(".site-header__brand"),
          titleLeft: title ? Math.round(title.left) : null,
          titleRight: title ? Math.round(title.right) : null,
          toggleRight: toggle ? Math.round(toggle.right) : null
        };
      });
      check(`No horizontal page overflow at ${vp.width}px`, layout.scrollWidth <= layout.innerWidth + 1, `${layout.scrollWidth} > ${layout.innerWidth}`);
      check(`Header controls are visible at ${vp.width}px`, layout.brandVisible && layout.menuVisible && (layout.toggleRight ?? 9999) <= vp.width + 1, JSON.stringify(layout));
      check(
        `Navigation mode is correct at ${vp.width}px`,
        vp.width >= 1200 ? layout.navVisible && layout.headerCtaVisible : !layout.navVisible,
        JSON.stringify({ nav: layout.navVisible, cta: layout.headerCtaVisible })
      );
      check(`Hero title starts inside the viewport at ${vp.width}px`, (layout.titleLeft ?? 0) >= 0, String(layout.titleLeft));

      if (shotsDir) {
        await page.screenshot({ path: join(shotsDir, `smoke-${vp.width}-top.png`) });
        if (vp.width === 1440 || vp.width === 375) {
          await page.screenshot({ path: join(shotsDir, `smoke-${vp.width}-full.jpeg`), fullPage: true, type: "jpeg", quality: 72 });
        }
      }

      if (vp.width === 375) {
        await page.locator("#menu-toggle").click();
        await page.waitForSelector(".menu.is-open", { timeout: 3000 });
        await page.waitForTimeout(950);
        const mobileMenu = await page.evaluate(() => {
          const menu = document.querySelector("#site-menu");
          if (!menu) return null;
          const rect = menu.getBoundingClientRect();
          const links = [...menu.querySelectorAll(".menu__link")].map((el) => el.getBoundingClientRect());
          return {
            scrollWidth: menu.scrollWidth,
            clientWidth: menu.clientWidth,
            scrollHeight: menu.scrollHeight,
            clientHeight: menu.clientHeight,
            linksInside: links.every((r) => r.left >= -1 && r.right <= rect.right + 1),
            visibleLinks: links.filter((r) => r.width > 0 && r.height > 0).length
          };
        });
        check("Mobile menu fits the 375px viewport", Boolean(mobileMenu) && mobileMenu.scrollWidth <= mobileMenu.clientWidth + 1 && mobileMenu.linksInside, JSON.stringify(mobileMenu));
        if (shotsDir) await page.screenshot({ path: join(shotsDir, "smoke-375-menu.png") });
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector(".menu.is-open"), null, { timeout: 3000 });
        await page.waitForTimeout(250);
      }
      if (vp.width === 375) {
        const narrow = await page.evaluate(() => {
          const grid = document.querySelector(".hero__stats");
          const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0;
          const feature = document.querySelector(".feature")?.getBoundingClientRect();
          const firstVisual = document.querySelector(".feature__media")?.getBoundingClientRect();
          const body = document.querySelector(".feature__body")?.getBoundingClientRect();
          return { statColumns: cols, featureStacked: Boolean(feature && firstVisual && body && body.top >= firstVisual.bottom - 2), featureWidth: feature ? Math.round(feature.width) : null };
        });
        check("Mobile layout stacks hero stats (2 columns) and feature media above copy", narrow.statColumns === 2 && narrow.featureStacked, JSON.stringify(narrow));
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.waitForTimeout(350);

    check("No uncaught page errors on the main pass", bucket.pageErrors.length === 0, bucket.pageErrors.slice(0, 2).join(" | "));
    check("No console errors on the main pass", bucket.consoleErrors.length === 0, bucket.consoleErrors.slice(0, 3).join(" | "));
    check("No failed network requests", bucket.failedRequests.length === 0, bucket.failedRequests.slice(0, 3).join(" | "));
    check("No 4xx/5xx responses", bucket.badResponses.length === 0, bucket.badResponses.slice(0, 3).join(" | "));
    await context.close();

    /* ============================================================
       3. Reduced motion + deep link
       ============================================================ */
    console.log("\n4. Reduced motion & deep link");
    {
      const rmContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
      const rmPage = await rmContext.newPage();
      const rmBucket = { pageErrors: [], consoleErrors: [], failedRequests: [], badResponses: [] };
      watchPage(rmPage, rmBucket);
      await rmPage.goto(`${baseUrl}#education`, { waitUntil: "networkidle", timeout: 45000 });
      await rmPage.waitForSelector(".site-header.is-ready", { timeout: 8000 });
      await waitForLiveGitHub(rmPage);
      await rmPage.waitForTimeout(700);
      const rmState = await rmPage.evaluate(() => {
        const visible = (selector) => {
          const el = document.querySelector(selector);
          if (!el) return false;
          const style = getComputedStyle(el);
          return style.visibility !== "hidden" && Number(style.opacity) > 0.9;
        };
        const edu = document.getElementById("education")?.getBoundingClientRect();
        return {
          preloader: Boolean(document.querySelector(".preloader")),
          heroLineVisible: visible(".hero__line > span"),
          headerVisible: visible(".site-header"),
          eduTop: edu ? Math.round(edu.top) : null,
          hash: location.hash,
          scrollY: Math.round(window.scrollY),
          anchored: Boolean(document.activeElement)
        };
      });
      check("Intro is skipped for prefers-reduced-motion", !rmState.preloader);
      check("Hero content is immediately visible under reduced motion", rmState.heroLineVisible && rmState.headerVisible, JSON.stringify(rmState));
      check("Deep link /#education lands on the section", rmState.hash === "#education" && rmState.scrollY > 200 && rmState.eduTop !== null && Math.abs(rmState.eduTop - 64) < 16, JSON.stringify(rmState));

      await rmPage.locator("#ai-agents").scrollIntoViewIfNeeded();
      await rmPage.waitForTimeout(400);
      const rmAgents = await rmPage.evaluate(() => ({
        caption: document.querySelector(".loop__caption-state")?.textContent?.trim() || "",
        running: Boolean(document.querySelector(".loop__autoplay-dot.is-running")),
        phaseBefore: document.querySelector(".loop-detail__title")?.textContent || ""
      }));
      await rmPage.waitForTimeout(4800);
      const rmPhaseAfter = await rmPage.locator(".loop-detail__title").textContent();
      check("Agent loop does not auto-advance under reduced motion", rmAgents.phaseBefore === rmPhaseAfter && /reduced motion/i.test(rmAgents.caption) && !rmAgents.running, JSON.stringify({ ...rmAgents, rmPhaseAfter }));

      await rmPage.locator("#contact").scrollIntoViewIfNeeded();
      await rmPage.waitForTimeout(250);
      check("Scroll-reveal content is visible under reduced motion", await rmPage.evaluate(() => {
        const el = document.querySelector(".contact__pitch");
        if (!el) return false;
        const style = getComputedStyle(el);
        return style.visibility !== "hidden" && Number(style.opacity) > 0.9;
      }));
      check("No console/page errors under reduced motion", rmBucket.pageErrors.length === 0 && rmBucket.consoleErrors.length === 0, [...rmBucket.pageErrors, ...rmBucket.consoleErrors].slice(0, 2).join(" | "));
      await rmContext.close();
    }

    /* ============================================================
       4. Graceful fallback when the GitHub API is unreachable
       ============================================================ */
    console.log("\n5. GitHub API fallback");
    {
      const fbContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      await fbContext.addInitScript(() => {
        try {
          sessionStorage.setItem("gbm-intro-seen", "1");
        } catch {
          /* ignore */
        }
      });
      const fbPage = await fbContext.newPage();
      let abortCount = 0;
      await fbPage.route("**/api/github-projects*", async (route) => {
        abortCount += 1;
        await route.abort("failed");
      });
      await fbPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
      await fbPage.waitForSelector(".gh__status-dot.is-fallback", { timeout: 10000, state: "attached" });
      await fbPage.waitForTimeout(400);
      const fb = await fbPage.evaluate(() => ({
        notice: document.querySelector(".gh__notice")?.textContent || "",
        cards: document.querySelectorAll(".gh-card:not(.gh-card--cta)").length,
        cta: Boolean(document.querySelector(".gh-card--cta")),
        status: document.querySelector(".gh__status")?.textContent || ""
      }));
      check("Fallback notice replaces the live status", /Cached snapshot/i.test(fb.status) && /Showing the last synced snapshot/i.test(fb.notice), JSON.stringify(fb));
      check("Cached snapshot still renders both library projects + CTA", fb.cards === 2 && fb.cta, JSON.stringify({ cards: fb.cards, cta: fb.cta }));
      await fbPage.locator(".gh__notice-btn").click();
      await fbPage.waitForTimeout(500);
      check("'Try again' retries the API and stays in fallback on failure", abortCount >= 2 && (await fbPage.locator(".gh__status-dot.is-fallback").count()) === 1, `attempts: ${abortCount}`);
      await fbContext.close();
    }

    /* ============================================================
       5. Deep link on a normal page load with motion enabled
       ============================================================ */
    console.log("\n6. Deep link with motion enabled");
    {
      const dlContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      await dlContext.addInitScript(() => {
        try {
          sessionStorage.setItem("gbm-intro-seen", "1");
        } catch {
          /* ignore */
        }
      });
      const dlPage = await dlContext.newPage();
      await dlPage.goto(`${baseUrl}#work`, { waitUntil: "networkidle", timeout: 45000 });
      await dlPage.waitForSelector(".site-header.is-ready", { timeout: 8000 });
      await dlPage.waitForTimeout(2200);
      const dl = await dlPage.evaluate(() => {
        const work = document.getElementById("work")?.getBoundingClientRect();
        return { hash: location.hash, top: work ? Math.round(work.top) : null, scrollY: Math.round(window.scrollY) };
      });
      check("Deep link /#work scrolls to Featured Projects after load", dl.hash === "#work" && dl.scrollY > 500 && dl.top !== null && Math.abs(dl.top - 64) < 140, JSON.stringify(dl));
      await dlContext.close();
    }
  } finally {
    await browser.close();
    if (localServer) await new Promise((resolveClose) => localServer.close(resolveClose));
  }

  console.log(`\n${failed === 0 ? "ALL CHECKS PASSED" : "CHECKS FAILED"} — ${passed} passed, ${failed} failed`);
  if (failed) {
    console.log("\nFailures:");
    for (const failure of results) console.log(`  - ${failure.name}${failure.detail ? ` — ${failure.detail}` : ""}`);
  }
  console.log("");
  if (failed) process.exitCode = 1;
}

run().catch((error) => {
  console.error("\nSmoke test crashed:", error);
  process.exitCode = 1;
});
