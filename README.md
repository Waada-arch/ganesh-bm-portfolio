# Ganesh BM — Portfolio

Source for **https://ganeshbm-portfolio.netlify.app/** — the portfolio of **Ganesh BM**, Creative AI/ML Engineer and AI Agent Developer.

A single-page, editorial-luxury portfolio built around an original art direction called **Warm Signal** (bone paper, ink, vermilion, electric violet and teal on dark "night" interludes). Everything on the page is written fresh from Ganesh's résumé, live project URLs and public GitHub repository metadata. No template, stock theme, or third-party owner content is used.

**Two routes share this codebase:**

| Route | Experience |
|---|---|
| `/` | **Golden Hour Karnataka** — a 3D scroll journey from a pastel golden-hour Bengaluru riverside to a Mysuru rooftop at dusk, with a scooter preloader, an avatar traveller, six stops (Home, About, Craft, Track record, Work, Contact), cinematic stripes, a manifest-style menu, the "Better Day" soundtrack with original Web Audio SFX, and a full no-WebGL text fallback. |
| `/classic` (or `?classic=1`) | The original **Warm Signal** editorial page described below — always available as a fast, accessible fallback. |

No runtime UI framework, CSS-in-JS library or analytics script is shipped. The only network call the clone makes at runtime is `GET /api/github-projects` (plus its own static GLB model and local audio file).

| | |
|---|---|
| **Live site** | https://ganeshbm-portfolio.netlify.app/ |
| **Repository** | https://github.com/Waada-arch/ganesh-bm-portfolio |
| **Stack** | Vite 6 · React 19 · TypeScript 5 · Three.js + React Three Fiber · GSAP + ScrollTrigger · Lenis · custom CSS · Netlify Functions |
| **Hosting** | Netlify (static `dist/` + one serverless function, `/api/github-projects`) |

---

## Highlights

- **10 sections** — Hero/Introduction, About Me, Technical Skills, AI & Machine Learning, AI Agent Development, Work Experience, Featured Projects, GitHub Projects (live), Education, Contact.
- **Original interactive hero** — a custom GLSL "liquid orb" rendered with Three.js, lazy-loaded as its own async chunk so it never blocks first paint. Falls back to a CSS render when WebGL is unavailable, and is static under reduced motion.
- **Editorial motion** — GSAP ScrollTrigger reveals, Lenis smooth scrolling, a short opening curtain ceremony (skipped for `prefers-reduced-motion` or repeat visits within a session), and a bespoke cursor on fine pointers.
- **AI & ML section** — dark "night" interlude covering the applied AI work on the résumé with an animated neural-net canvas (lazy, pauses off-screen).
- **AI Agent Development section** — an animated five-phase agent loop plus a four-step pipeline story. Autoplay pauses on hover/focus or when off-screen and never auto-advances under reduced motion.
- **Featured Projects** — three curated case studies (TrafficSense AI, Flying AI Learning Villa, Bioverse Nexus) rendered as native `<dialog>` case-study sheets with keyboard trapping, Esc/backdrop close, scroll lock and focus restore.
- **Dynamic GitHub Projects** — fetches eligible public repositories at page load and on refresh through a serverless function; filters by language; degrades to a bundled build-time snapshot with a visible notice and retry when the API is unavailable.
- **SEO & sharing** — static prerendered HTML (`scripts/prerender.mjs`), canonical URL, Open Graph/Twitter cards with generated OG image, `Person` JSON-LD, `robots.txt`, `sitemap.xml`, web manifest, apple-touch-icon.
- **Accessibility** — semantic landmarks, skip link, visible focus rings, labelled controls, descriptive `alt` text, `aria-live` status for copy/GitHub refresh, focus traps in the menu overlay and project dialog, reduced-motion support.
- **Performance** — self-hosted latin-subset variable fonts, WebP project covers, split CSS/JS, long-lived caching headers for hashed assets.

## Tech stack

| Layer | Choice |
|---|---|
| Build | Vite 6 with `@vitejs/plugin-react`, `tsc -b` type-check |
| UI | React 19, TypeScript, hand-written CSS split by concern (`base`, `sections`, `work`, `responsive`) |
| 3D / hero | `three`, `@react-three/fiber` (custom ShaderMaterial orb, dynamic import) |
| Motion | `gsap` + `ScrollTrigger`, `lenis` |
| Fonts | `@fontsource-variable/syne`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/jetbrains-mono`, `@fontsource/instrument-serif` — self-hosted woff2, latin only |
| Backend | Netlify Function `netlify/functions/github-projects.mts` (`/api/github-projects`) |
| Build helpers | `sharp` (image optimisation + OG/app icon generation), `playwright-core` (post-build prerender + smoke test) |
| Hosting | Netlify (site `ganeshbm-portfolio`, team `superu`) |

No runtime UI framework, CSS-in-JS library or analytics script is shipped. The only network call the page makes at runtime is `GET /api/github-projects`.

## Project structure

```
.
├── index.html                  # meta, OG/Twitter, JSON-LD, fonts, favicon
├── netlify.toml                # build command, publish dir, function bundler, headers, SPA fallback
├── vite.config.ts
├── shared/
│   ├── curated-projects.mjs    # résumé-verified presentation details for the 5 projects
│   └── github-core.mjs         # shared GitHub fetch + eligibility rules (used by function & build)
├── netlify/functions/
│   └── github-projects.mts     # GET /api/github-projects (server-side proxy, cached at edge)
├── scripts/
│   ├── fetch-github.mjs        # prebuild: writes src/data/github-fallback.json
│   ├── prerender.mjs           # postbuild: renders the app to static HTML in dist/index.html
│   ├── optimize-images.mjs     # resizes/compresses raw screenshots into public/projects
│   ├── generate-covers.mjs     # original SVG covers for Bioverse Nexus & House Price Prediction
│   ├── generate-brand-assets.mjs # og-image.jpg + apple-touch-icon.png
│   ├── smoke-test.mjs          # Playwright end-to-end smoke test for the classic /classic page (local or --url live)
│   ├── clone-smoke.mjs         # Playwright end-to-end smoke test for the 3D clone at / (105 checks)
│   └── blender/
│       └── build-scooter.py    # reproducible Blender 4.5 script (run via Blender MCP) → public/clone/models/scooter.glb
├── public/
│   ├── projects/               # optimised WebP covers, original SVG covers, favicon, resume PDF
│   ├── resume/Ganesh_BM_Resume.pdf
│   ├── og-image.jpg, apple-touch-icon.png, favicon.svg
│   └── robots.txt, sitemap.xml, site.webmanifest
├── src/
│   ├── main.tsx, App.tsx, types.ts
│   ├── components/             # 17 components (Hero, HeroScene, HeroFallback, Header, MenuOverlay, ...)
│   ├── data/profile.ts         # all copy: about, skills, experience, education, awards, certifications
│   ├── data/github-fallback.json # last successful snapshot (generated by prebuild)
│   ├── hooks/useGitHub.ts      # live fetch, refresh, filters, abort & error handling
│   ├── lib/motion.ts           # Lenis init, scroll lock, reveal animations, anchor scrolling
│   ├── lib/format.ts
│   ├── clone/                  # 3D "Golden Hour Karnataka" clone
│   │   ├── CloneApp.tsx, clone.css, data.ts, store.ts
│   │   ├── three/              # React Three Fiber world: Sky, Water, Landmarks, Zones, Avatar, ScooterGLB, CameraRig
│   │   ├── ui/                 # Preloader, ScooterSvg, StaticFallback (no-WebGL + prerender target)
│   │   ├── hud/                # Chrome (route emblems, stripe, wipe), Panels (all résumé/project panels), Overlays (menu, credits, dialog)
│   │   ├── scroll/useJourney.ts # wheel / touch / keyboard travel
│   │   ├── audio/AudioEngine.ts # "Better Day" soundtrack + original Web Audio SFX
│   │   └── styles/             # preloader, world, panels, panels-work, overlays, static
│   └── styles/                 # classic: fonts.css, base.css, sections.css, work.css, responsive.css
├── replica/                    # recon map, feature matrix, reference screens (not deployed)
└── design-system/              # design tokens + guidelines (not deployed)
```

## Getting started

Requirements: Node.js 22+ (Netlify is pinned to Node 22) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

Build and preview the production bundle:

```bash
npm run build      # prebuild GitHub sync → tsc -b → vite build → postbuild prerender
npm run preview    # http://localhost:4173
npm run test:e2e   # classic /classic smoke test (95 checks) against dist/ with a stub API
npm run test:clone # 3D clone smoke test (105 checks) against dist/ with a stub API
```

Both suites use `playwright-core` and expect a local Chrome/Edge/Chromium (or `CHROME_PATH`). Pass `--url https://ganeshbm-portfolio.netlify.app` to run them against a deployed site, and `--shots` to write screenshots to `.playwright-mcp/`.

`npm run build` uses headless Chromium once, for `scripts/prerender.mjs`. It looks for `CHROME_PATH` / `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, then Playwright's browser cache, then an installed Chrome or Edge. The prerender is best-effort: if no browser is found (for example on a minimal CI image) it logs a warning and leaves the standard Vite HTML in place, so the build still succeeds and React renders client-side. Netlify's build image does not ship Chromium by default, so a Git-triggered build there skips prerender; deploying a locally built `dist/` (as this release did) includes the prerendered HTML.

### Environment variables

Nothing is required to run the site. Everything is optional and stays server-side.

| Variable | Where | Purpose |
|---|---|---|
| `GITHUB_TOKEN` | Netlify → Site configuration → Environment variables, scope **Functions** only, marked as secret | Optional fine-grained read-only PAT. Raises the GitHub API rate limit from 60 to 5,000 requests/hour and lets the function see public repositories reliably. Read only inside `netlify/functions/github-projects.mts`; never bundled into the client. |
| `GITHUB_TOKEN` | Local `.env` or shell | Used by `scripts/fetch-github.mjs` (prebuild) and `netlify dev`. Never commit `.env`. |
| `CHROME_PATH` | Local shell | Optional explicit browser path for prerender and smoke tests. |

Copy `.env.example` to `.env` if you want a local token. `.env*` is gitignored except the example.

## Dynamic GitHub projects

`GET /api/github-projects` (Netlify Function, same origin):

1. Calls the GitHub REST API for `Waada-arch`'s public repositories (anonymous, or authenticated with `GITHUB_TOKEN`).
2. Applies the eligibility rules in `shared/github-core.mjs`:
   - the portfolio's own repository names are excluded (`PORTFOLIO_REPO_NAMES` — includes `ganesh-bm-portfolio`);
   - a repository literally named `v` is excluded;
   - empty repositories, forks, and "code-only" repositories (no description/readme/topics) are excluded;
   - duplicates (e.g. renamed copies) are collapsed.
3. Merges curated, résumé-verified presentation details from `shared/curated-projects.mjs` onto the matching repositories and sorts featured case studies first.
4. Returns JSON shaped like `{ username, syncedAt, rateRemaining, authenticated, count, featuredCount, libraryCount, projects: [...] }`. Responses are cached at Netlify's edge (`s-maxage=300, stale-while-revalidate=86400`), so new eligible repositories appear on refresh without a rebuild.

The browser (`src/hooks/useGitHub.ts`) calls the function on mount and on **Refresh**, and keeps the API URL relative — there are no tokens or GitHub credentials in client code. If the function fails or the network is unavailable, the UI keeps the last successful snapshot (`src/data/github-fallback.json`, refreshed on every build) and shows a "Showing the last synced snapshot" notice with **Try again**.

Manual sync without a build: `npm run github:sync` (uses anonymous GitHub by default, `GITHUB_TOKEN` if set).

### Current eligible projects (5)

| Project | Repository | Live URL |
|---|---|---|
| **TrafficSense AI** *(featured case study)* | [traffic-signal-analyzer-with-3d-design](https://github.com/Waada-arch/traffic-signal-analyzer-with-3d-design) | https://trafficsense-ai-lime.vercel.app |
| **Flying AI Learning Villa** *(featured case study)* | [flying-villa](https://github.com/Waada-arch/flying-villa) | https://flying-villa-vehiclehub.netlify.app |
| **Bioverse Nexus** *(featured case study)* | [bio_verse](https://github.com/Waada-arch/bio_verse) | https://bio-verse-293.netlify.app |
| **VehicleHub** *(library)* | [VehicleHub-Smart-Vehicle-and-Driver-Management-Platform](https://github.com/Waada-arch/VehicleHub-Smart-Vehicle-and-Driver-Management-Platform) | — (the old `vehicle-order.vercel.app` link is dead and is not shown) |
| **House Price Prediction** *(library)* | [house_Predicting](https://github.com/Waada-arch/house_Predicting) | — |

Excluded on purpose: `v` and the portfolio repository itself. No live demo URL is invented: a project only gets a demo button when a working URL is supplied in `shared/curated-projects.mjs`.

## Editing content

- **Text, experience, education, skills, awards, certifications** → `src/data/profile.ts`. Facts must come from the résumé; do not add clients, metrics, certificates or employers that are not documented.
- **Project descriptions, highlights, covers, demo links, featured flag** → `shared/curated-projects.mjs`.
- **Section order / shell** → `src/App.tsx`, `src/components/Header.tsx`, `src/components/MenuOverlay.tsx` (menu labels and numbering).
- **Colours, type, spacing, motion** → `src/styles/base.css` design tokens and `design-system/ganesh-bm-portfolio/`.
- **Covers** → replace files under `public/projects/` (or add new entries to `scripts/generate-covers.mjs` for generated SVGs) and reference them from `curated-projects.mjs`.

## Testing

`npm run test:e2e` runs `scripts/smoke-test.mjs` — 95 checks against the built `dist/` with a local static server and a stub `/api/github-projects` that serves the bundled fallback JSON:

- intro ceremony plays once, completes, unlocks scroll and stores the session flag;
- all 10 sections, metadata, JSON-LD, fonts, counts of cards/rows/jobs/pipeline phases;
- all 5 repo links, the 3 live demo URLs, résumé PDF availability, no empty anchors, `rel=noopener` on new tabs;
- every image decodes after scrolling; case-study dialog opens, closes with Esc/button and restores focus; filter pills; refresh; copy-email; mobile menu focus wrap, Esc and anchor navigation;
- layout overflow and navigation mode at 1440 / 1024 / 768 / 375 px;
- reduced-motion: no preloader, no agent autoplay, content visible, deep link `#education` works;
- API failure: fallback notice, 2 library cards + CTA remain, "Try again" retries.

Against a deployed site (real function, no stubs):

```bash
node scripts/smoke-test.mjs --url https://ganeshbm-portfolio.netlify.app --shots .playwright-mcp
```

`--shots [dir]` additionally writes viewport and full-page screenshots. The script uses `playwright-core` and expects a local Chrome/Edge/Chromium (or `CHROME_PATH`).

### Clone smoke test (`npm run test:clone`)

`scripts/clone-smoke.mjs` runs 105 checks against the built `dist/` with a stub `/api/github-projects`:

- preloader counter → 100 → START unlocks, 5 truthful proof badges, scooter illustration, START enters the world;
- WebGL canvas, 4 route emblems, locator, rail, home panel, scroll pill, first cinematic stripe;
- wheel / next-button / route-emblem / keyboard / touch travel across all six stops; every cinematic title line fits (`scrollWidth <= clientWidth`); Profiles, AI & ML, AI Agents loop, Experience, Education, Featured, GitHub Library, Contact panels and tabs; language filters; refresh; project dialog open/Esc/focus restore; copy email; credits; sound toggle; menu overlay focus and wheel guard;
- layouts at 1440 / 1024 / 768 / 390 px with no horizontal overflow; mobile menu and panel fit; scroll pill clears the route emblems;
- reduced motion (`?quality=low`) skips the preloader and keeps the agent loop manual;
- API failure → cached snapshot notice, two library cards, "Try again" retry;
- WebGL disabled → complete static fallback with every résumé section, one `h1`, alt text, named controls, fitted hero title;
- `/classic` and `?classic=1` still render the Warm Signal page; prerendered HTML carries the full text for crawlers; `robots.txt` and `sitemap.xml` are served; no asset is loaded from the reference site.

### 3D assets & Blender MCP

`public/clone/models/scooter.glb` is an original 111-part retro scooter modelled from primitives in Blender 4.5.10 LTS through the Blender MCP addon and exported with Y-up orientation (`scripts/blender/build-scooter.py` is the reproducible source). `ScooterGLB.tsx` loads it with Suspense and an error boundary; if the GLB fails the procedural `ScooterModel` renders instead. The world, avatar, landmarks, route emblems and UI sound effects are original procedural code - nothing is downloaded from any third-party portfolio.

### Soundtrack

`public/clone/audio/better-day.mp3` is **"Better Day" by penguinmusic (No Copyright Music)**, bundled locally and looped once the visitor presses START with sound on. It is credited in the in-app Credits panel. UI cues remain original Web Audio synthesis. The file is cached for a week via `netlify.toml` headers for `/clone/audio/*`.

## Deployment

Netlify project `ganeshbm-portfolio` (team `superu`) builds from this repository with the settings already in `netlify.toml`:

- Build command: `npm run build` (Node 22)
- Publish directory: `dist`
- Functions directory: `netlify/functions` (`esbuild` bundler)
- Headers: immutable caching for `/assets/*`, a week of caching for `/projects/*`, `/clone/models/*` and `/clone/audio/*`, inline disposition for the résumé PDF, `nosniff` / `SAMEORIGIN` / strict referrer / restrictive permissions policy site-wide.
- SPA fallback: `/* → /index.html 200` (the function path `/api/github-projects` is matched first by Netlify).

To ship from a clean clone: push/commit and build from `netlify.toml` (the Netlify UI build runs `npm run build` and bundles `netlify/functions`). From the command line, `npx netlify-cli deploy --prod --dir=dist --functions=netlify/functions` publishes the local build byte-for-byte, including the prerendered HTML. Note that the Netlify MCP `deploy-site` helper only uploads the static directory — it does not bundle the function or apply `netlify.toml` headers — so use the CLI or a Git-connected build for full deployments. After any deploy, confirm `https://ganeshbm-portfolio.netlify.app/api/github-projects` returns the 5 projects with `count: 5` and run the live smoke test above.

## Manual actions & known limitations

- **Custom domain** — the site is live on its Netlify subdomain. To attach a personal domain, add it in Netlify → Domain management, update the `https://ganeshbm-portfolio.netlify.app` URLs in `index.html` (canonical, Open Graph, JSON-LD), `public/robots.txt`, `public/sitemap.xml` and `public/site.webmanifest`, and redeploy.
- **Optional `GITHUB_TOKEN`** — without a function-scoped token the endpoint uses anonymous GitHub API calls (60/hour per Netlify egress IP); edge caching usually absorbs this, and the bundled snapshot covers any 403/429. Adding the token makes live refresh dependable.
- **`GITHUB_TOKEN` does not affect the client bundle** — verify after changes with `grep` on `dist/assets/*.js` if you edit the function.
- **Prerender needs Chromium** during build; if absent the build succeeds with the plain Vite HTML and React still renders client-side.
- **Old VehicleHub demo URL** (`vehicle-order.vercel.app`) returns 404 and is intentionally omitted; Bioverse's preview is labelled "Live preview".
- **Reference material** in `replica/` and `design-system/` is documentation only; Netlify publishes `dist/` only.

## License & credits

Personal portfolio of Ganesh BM. Code and original generated artwork (SVG covers, OG image, shader, animations, copy) are original to this repository. Project screenshots in `public/projects/` belong to their respective projects. Fonts are used under the SIL Open Font License via Fontsource.
