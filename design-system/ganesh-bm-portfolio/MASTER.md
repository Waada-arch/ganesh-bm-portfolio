# Warm Signal — Design System Master

**Project:** Ganesh BM Portfolio · <https://ganeshbm-portfolio.netlify.app/>
**Concept:** editorial-luxury meets engineering signal. A warm bone-paper page with ink typography, broken by dark "night" interludes for the AI & ML, AI Agent Development and footer areas. Accents (vermilion, violet, teal) are used sparingly, as signals.
**Runtime source of truth:** `src/styles/base.css` (`:root` tokens), `sections.css`, `work.css`, `responsive.css`. `tokens.css` / `tokens.json` in this folder mirror the tokens for reference.

---

## 1. Colour

| Role | Token | Hex / value | Where |
|---|---|---|---|
| Page background | `--paper` | `#ece7dd` | Body, light sections |
| Raised paper | `--paper-bright` / `--paper-soft` / `--paper-deep` | `#f7f2e9` / `#f2ede4` / `#e4ddd0` | Cards, panels, wells |
| Primary text | `--ink` | `#121110` | Headings, body on paper |
| Secondary text | `--ink-soft` / `--muted` | `#3f3a34` / `#6c645a` | Ledes, captions |
| Hairlines | `--line` / `--line-strong` | `rgba(18,17,16,.14 / .28)` | Dividers, borders |
| Primary accent | `--coral` | `#ff5a2c` | Hover ink, indices, orb, focus |
| Deep accent | `--coral-deep` | `#d33d11` | Text on paper where `--coral` fails contrast |
| Soft accent | `--coral-soft` | `#ffb596` | Highlights on night |
| Secondary signals | `--violet` / `--teal` | `#5b4bff` / `#2ee6d6` | Category tags, AI/ML accents |
| Night background | `--night` / `--night-2` / `--night-3` | `#0c0c11` / `#131219` / `#1a1922` | Night sections, shells |
| Night text | `--night-text` / `--night-muted` / `--night-faint` | `#f2ede4` / 64% / 42% | Text on night |
| Night lines | `--night-line` / `--night-line-strong` | 14% / 28% warm white | Borders on night |

**Rules**
- Coral `#ff5a2c` on paper is for large text, marks and fills; for small body copy on paper use `--coral-deep` or ink.
- Never put dusk/slate greys on night; night neutrals are warm white at reduced opacity.
- Project accents are data-driven (`accent` per project in `shared/curated-projects.mjs`) and only appear as tags, glow and cover tints.

## 2. Typography

Self-hosted via `src/styles/fonts.css` from Fontsource (latin subset woff2 only). No Google Fonts request at runtime.

| Family | CSS var | Role | Notes |
|---|---|---|---|
| **Syne Variable** (400–800) | `--font-display` | H1–H3, big statements, stat numerals | Tight tracking, often uppercase or sentence case |
| **Space Grotesk Variable** (300–700) | `--font-body` | Body, lede, buttons | Default body font |
| **Instrument Serif** (400 italic only) | `--font-serif` | Accent words in headings (`<em class="serif">`) | Never used for body copy |
| **JetBrains Mono Variable** (100–800) | `--font-mono` | Labels, indices, eyebrows, metadata, code tags | Uppercase, tracked out |

**Scale in practice** (`clamp()` based, see base.css): hero display up to ~12vw on desktop; section titles `clamp(2.4rem, 5.4vw, 5.2rem)`; section index labels `.mono` 11–12px; body 16–19px with 1.6 line-height.

**Heading pattern:** each section opens with `SectionHead` — a mono index + label row, a large Syne title with at least one `<em class="serif">` accent word, and a short lede.

## 3. Layout & spacing

- Container max `1440px`; gutter `clamp(20px, 5vw, 72px)`.
- Sections use generous vertical rhythm (`clamp`-based padding) and hairline top borders.
- Breakpoints exercised by the smoke test: **1440 / 1024 / 768 / 375**. Full desktop nav shows from 1200px; below that the header collapses to brand + Résumé chip (≥560px) + menu toggle.
- Radii: `--radius-lg 28px` (media frames, dialogs), `--radius-md 22px` (cards), `--radius-sm 14px` (chips, inputs).
- Fixed header height 64px; anchor offset matches (`scrollToTarget` offset −64).

## 4. Motion

| Moment | Behaviour | Reduced motion |
|---|---|---|
| Intro curtain | ~3s counter, name reveal, slide-up exit; once per session | Skipped entirely |
| Hero entrance | Masked line reveal + staggered fade | Final state immediately |
| Orb shader | Slow noise-warped liquid sphere, pointer parallax | Static frame / CSS fallback |
| Scroll reveals | GSAP ScrollTrigger (`data-reveal`, `data-reveal-group`), ~0.7–1.1s `expo.out`, once | Visible, no transform |
| Smooth scroll | Lenis 1.3s ease for anchors and menu navigation | Native instant/auto scroll to target |
| Agent loop | Auto-advances every 4.6s while in view, unpaused, motion allowed | Manual only, caption says so |
| Hover / focus | 150–350ms CSS transitions; underline sweeps, arrow nudges, cover zoom on media | Same (non-motion-critical opacity/colour only) |
| Custom cursor | Follower dot on fine pointers only (`@media (pointer: fine)`) | Static system cursor |

Easing tokens: `--ease-out cubic-bezier(0.22, 1, 0.36, 1)` and `--ease-in-out cubic-bezier(0.76, 0, 0.24, 1)`.

## 5. Components (with states)

- **Header** — translucent paper blur once scrolled, brand monogram + wordmark, 10 anchor links with active-section state, Résumé pill, menu toggle (44px target). Hidden (`is-ready` removed) while intro plays.
- **MenuOverlay** — full-screen ink/night panel, large numbered serif/Syne links, contact email; states: closed / opening / open; focus trapped, `aria-modal`, Esc closes.
- **Buttons** — `.btn` variants: solid ink on paper, coral fill (`btn--coral`), outline, night-inverted, small header chip. Always visible `:focus-visible` coral/teal ring with offset.
- **SectionHead** — index, mono label, display title, lede.
- **Project card / Feature spread** — large cover media button (aspect ~16/10, zoom on hover), meta row, title button opens dialog, summary, chapter list, tech chips, "Open case study" affordance.
- **ProjectModal** — native `<dialog>` sheet, sticky close, category, title, lede, hero image, highlights list, gallery, stack chips, live demo + repo buttons, meta footer. Backdrop blur; locked scroll; focus restored to opener.
- **GitHub library card** — repo name, title, summary, language dot, stars/forks, tech chips, highlights preview, "View repository"; CTA card links to `github.com/Waada-arch`.
- **GitHub status row** — pulsing dot states `is-loading` / `is-live` / `is-fallback` / refreshing; Refresh button; filter pills with `aria-pressed`; fallback notice with retry.
- **Skill row / Role card / Job / Edu card / Credential** — hairline divided rows or paper cards with mono periods and display titles.
- **Agent loop** — 5 selectable phase nodes, progress rail, detail panel (title, description, tools chips), autoplay pause on hover/focus, caption states: Auto-advancing / Paused / Manual mode · reduced motion.
- **Contact** — oversized email link, copy button with `aria-live` status ("Email copied to clipboard"), mailto, phone, LinkedIn, GitHub, location; footer with back-to-top.

## 6. Imagery

- Real screenshots: `trafficsense-cover.webp`, `trafficsense-dashboard.webp`, `flying-villa-cover.webp`, `flying-villa-interior.webp`, `vehiclehub-cover.webp` (optimised from `assets-src/`, not committed).
- Original generated SVG covers: `bioverse-cover.svg` (hybrid organism from DNA strands), `house-price-cover.svg` (scatter plot + fitted regression curve) — made by `scripts/generate-covers.mjs`, never copied from the projects or reference.
- Brand: `public/favicon.svg`, generated `og-image.jpg` (1200×630) and `apple-touch-icon.png` (180×180) from `scripts/generate-brand-assets.mjs`.
- All `<img>` elements carry descriptive `alt`; cover buttons have accessible labels describing the action.

## 7. Accessibility & quality bar

- Landmarks: header, nav, main, 10 sections with `aria-labelledby`, footer; skip link first in tab order.
- One `<h1>` (hero). Every button/link has a programmatic name; no empty anchors; no duplicate ids.
- `prefers-reduced-motion: reduce` honoured in JS and CSS.
- Contrast: ink on paper ≈ 15:1; night text on night ≈ 14:1; muted text checked to stay ≥ 4.5:1 for body sizes. Coral is reserved for large text/fills on paper; use `--coral-deep` for small copy.
- No horizontal overflow at 375 / 768 / 1024 / 1440 (verified by smoke test).
- External links use `target="_blank" rel="noopener noreferrer"`; email/phone are plain `mailto:`/`tel:`.

## 8. Content rules

- Facts come only from Ganesh's résumé, his live demos and public GitHub repositories. No invented clients, metrics, awards, employers or testimonials.
- Project copy lives in `shared/curated-projects.mjs`; profile copy in `src/data/profile.ts`.
- Voice: direct, specific, confident; technical detail over adjectives; no buzzword soup, no emoji icons (icons are inline SVG in `src/components/Icons.tsx`).

## 9. Checklist before shipping a change

- [ ] `npm run build` passes (type-check, Vite, prerender)
- [ ] `npm run test:e2e` → all checks pass
- [ ] `replica/features.csv` status updated if a feature changed
- [ ] No reference-site copy, assets, names or awards anywhere in `src/` or `public/`
- [ ] No secrets or `.env` files staged (`git status` check)
- [ ] Live deploy re-tested with `node scripts/smoke-test.mjs --url https://ganeshbm-portfolio.netlify.app`
