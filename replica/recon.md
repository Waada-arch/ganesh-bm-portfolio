# Recon Map — Reference inspiration vs. Ganesh BM portfolio

**Reference studied:** <https://www.sebastien-lempens.com/> (only as a structural/motion inspiration — no copy, assets, branding, audio, award badges or code from it are used).
**Replica built:** Ganesh BM portfolio → <https://ganeshbm-portfolio.netlify.app/>
**Art direction of our build:** original "Warm Signal" editorial-luxury system (see `design-system/ganesh-bm-portfolio/`).

> This folder is internal documentation. `replica/screens/` is gitignored and nothing here is published — Netlify only deploys `dist/`.

---

## 1. What the reference does

| Area | Observation on sebastien-lempens.com | Our original take |
|---|---|---|
| Entry | Black preloader with a `000` counter and an explicit **start** link; prompts "For the best experience — turn your sound on / switch to desktop"; award badges (Awwwards, FWA, CSSDA, Orpetron, WDA) and a cookie consent bar. | A ~3s typographic curtain (`Preloader.tsx`): counter, name, role line, curtain slides up. No sound prompt, no fake awards, no cookie banner (no analytics are loaded). Skipped for `prefers-reduced-motion` and on repeat visits in a session. |
| Navigation | Vertical scroll indicator "Scrll", fixed lists (home / about / projects / contact), menu + sound toggles. | Sticky top header with numbered section links, a Resume pill, a 44px menu toggle opening a full-screen **MenuOverlay** with 10 numbered destinations, focus trap + Esc. |
| Hero | Sound-on, desktop-first, WebGL showpiece. | Original custom GLSL **liquid orb** (Three.js / R3F, async chunk) on a bone-paper editorial layout: oversized Syne headline + Instrument Serif italic accents, role marquee, 3 proof stats (5 eligible repos, 2 live AI demos, 3 roles). CSS fallback if WebGL fails. |
| Story | Scroll-driven chapters with heavy scroll-jacking and audio. | Lenis smooth scroll + GSAP ScrollTrigger reveals. Never hijacks scroll length; reduced motion shows final states immediately. |
| Project presentation | Media-heavy project chapters. | 3 **featured case studies** (TrafficSense AI, Flying AI Learning Villa, Bioverse Nexus) as alternating editorial spreads with real screenshots, chapters, highlights, native `<dialog>` case-study sheet (gallery, stack, demo + repo links, focus trap, scroll lock, focus restore). |
| GitHub | Not present on the reference. | Live **GitHub Projects** library: serverless `/api/github-projects` fetches @Waada-arch's public repos on load + Refresh, applies eligibility rules, language filter pills, bundled snapshot fallback. |
| Content | Designer/art-director portfolio in French/English with audio. | 10 sections written from Ganesh's résumé and project evidence — AI/ML Engineer + AI Agent Developer. |
| Accessibility | `javascript:void(0)` links, div-based controls, `user-select` styling. | Real `<button>`/`<a>`, skip link, landmarks, labelled controls, visible focus, `aria-live` status, reduced-motion support. |

Reference captures: `replica/screens/ref-01-preload.png`, `ref-02-after-start.png`, `ref-03-started.png` (Playwright snapshots taken on 2026-12-26; the live reference may change).

## 2. Screen inventory (our build)

Single page at `/` plus in-page overlays. Each `#id` doubles as a menu destination and deep-link target.

| # | Screen / section | `id` | Component | Key elements |
|---|---|---|---|---|
| 00 | Preloader curtain | — | `Preloader.tsx` | Counter, name lockup, slide-up exit, `sessionStorage["gbm-intro-seen"]` |
| 01 | Header | — | `Header.tsx` | Monogram, nav (≥1200px), Résumé CTA, Menu toggle |
| 02 | Hero / Introduction | `top` | `Hero.tsx`, `HeroScene.tsx`, `HeroFallback.tsx` | H1 with italic serif accents, role marquee, orb shader, stats, primary CTAs |
| 03 | About Me | `about` | `About.tsx` | Portrait-less editorial bio, fact panel, values |
| 04 | Technical Skills | `skills` | `Skills.tsx` | 9 skill rows grouped by discipline |
| 05 | AI & Machine Learning | `ai-ml` | `AIML.tsx` | Dark "night" interlude, neural canvas, capability cards |
| 06 | AI Agent Development | `ai-agents` | `AIAgents.tsx` | 5-phase interactive agent loop (autoplay w/ pause, manual, reduced-motion safe), 4-step pipeline |
| 07 | Work Experience | `experience` | `Experience.tsx` | 3 roles from the résumé |
| 08 | Featured Projects | `work` | `FeaturedProjects.tsx`, `ProjectModal.tsx` | 3 case studies, dialog with gallery/stack/links |
| 09 | GitHub Projects | `github` | `GitHubProjects.tsx` | Status (Live / Refreshing / Cached snapshot), Refresh, language filters, library cards, "more on GitHub" CTA |
| 10 | Education | `education` | `Education.tsx` | 2 degrees, certifications, achievements |
| 11 | Contact | `contact` | `Contact.tsx` | Copy-email with `aria-live` confirmation, mailto, phone, LinkedIn, GitHub, footer |

### Overlays & transient states

- **Menu overlay** — opens from header toggle; focus moves inside and wraps (Tab/Shift+Tab); Esc closes, unlocks scroll, restores focus; anchor click closes and scrolls to section with header offset.
- **Case-study dialog** — one per featured project; native modal `<dialog>`, Esc/close/backdrop close, Lenis lock/unlock, focus restore to opener.
- **GitHub states** — loading skeleton, live, refreshing (button disabled + spinner), fallback notice + "Try again", empty-filter state.
- **Copy email states** — idle → copying → copied (icon + label + live region) → reset after 2.4s.

## 3. User flows

1. **First visit** → preloader curtain (~3s, scroll locked) → header slides in → hero reveal → scroll through 10 sections (reveals on enter) → GitHub library fetches live data → CTA to contact / résumé / GitHub.
2. **Repeat visit (same session)** → no preloader; straight to hero.
3. **Reduced motion** → no preloader, no orb animation, no reveal offsets, agent loop manual, neural canvas static.
4. **Explore a project** → Featured Projects → open case-study dialog (cover or title) → view highlights/gallery → demo or repo opens in new tab → Esc/close returns focus.
5. **Deep link** → `/#education`, `/#work`, … → after intro skip/complete, page lands on the section offset by the 64px header.
6. **Copy email** → Contact → Copy → clipboard holds `ganeshagbm24@gmail.com` → live confirmation → auto reset.
7. **GitHub refresh** → GitHub section → Refresh → `GET /api/github-projects?refresh=<ts>` → status cycles and cards re-render. On failure → cached snapshot + notice + retry.
8. **Degraded GitHub API** → page loads with bundled snapshot, fallback notice, 2 library cards + CTA still usable.

## 4. Data model (as used by the UI/API)

```
GitHubPayload
├─ source: "github" | "fallback"
├─ username: "Waada-arch"
├─ syncedAt: ISO timestamp
├─ total, featured, library: numbers
└─ projects: Project[]
   ├─ id (repo name), title, subtitle, category, year
   ├─ description, highlights[], tech[], accent
   ├─ repoUrl, homepage, demo, demoLabel
   ├─ stars, forks, language, pushedAt, topics[]
   ├─ cover, coverPosition, gallery[{src, alt}]
   ├─ featured: boolean, order: number
   └─ eligible: true

Profile items (src/data/profile.ts)
├─ roles[], stats[], about, values[]
├─ skillGroups[9], aiCapabilities[], agentStages[5], agentPipeline[4]
├─ experience[3], education[2], certifications[], achievements[]
└─ contact: email, phone, linkedin, github, location, resume path
```

Server: `shared/github-core.mjs` fetches `https://api.github.com/users/Waada-arch/repos?per_page=100&sort=pushed`, filters eligibility, merges curation, returns payload. `scripts/fetch-github.mjs` writes the same payload to `src/data/github-fallback.json` before each build.

## 5. Feature matrix

See `replica/features.csv` (columns: `id, area, feature, priority, in_reference, in_replica, status, notes`). Summary: 34 tracked features, 0 missing must-haves.

## 6. Open questions / limitations

- Reference is heavily audio/desktop oriented; our build intentionally drops audio and sound prompts (accessibility + autoplay policy).
- VehicleHub has no working live demo (old Vercel deployment 404s) → repo-only card.
- Bioverse has a live preview but no cover screenshot from the running app; an original generated SVG cover is used and labelled as illustration inside the case study.
- Custom domain, real `og:image` re-scrape by social networks, and optional `GITHUB_TOKEN` are post-launch manual steps (documented in `README.md`).
