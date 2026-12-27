# plan.md — True clone of sebastien-lempens.com, rebuilt for Ganesh BM

> **Status:** plan for approval · no clone code written yet · current live site (Warm Signal) stays untouched until the clone passes review.
> **Reference:** https://www.sebastien-lempens.com/
> **Target:** same experience for **Ganesh BM — Creative AI/ML Engineer | AI Agent Developer**, using Ganesh's résumé, live demos and GitHub repos.
> **Evidence folder:** `.playwright-mcp/ref-recon/` (captured 2026-12-27) + `replica/screens/ref-01..03`.

---

## 0. Why the current site is not a clone (honest assessment)

The first build took the reference as "inspiration" and produced a 2D editorial portfolio with its own Warm Signal art direction. That is **not** what was asked. The reference is a **real-time 3D, scroll-driven, audio-led experience**: a pastel Paris riverfront, a controllable avatar, a scooter preloader, sound design, a journey across regions, 3D world-space panels. None of that exists in the current build.

This plan replaces the public experience with an experience that matches the reference's structure, mechanics, pacing and mood — with Ganesh's content and original assets/code (not Sébastien's name, awards, 3D models, music or source).

---

## 1. What the reference actually is (teardown)

### 1.1 Stack observed

| Layer | Reference | Evidence |
|---|---|---|
| 3D | **Three.js r161 + React Three Fiber + drei** (`Html`, `SkeletonUtils`, `useAnimations` helpers) | `data-engine="three.js r161"` on canvas; JS bundle strings; credits panel |
| State | **Zustand** | `useStore`/`create` in bundle; credits list |
| Build | Vite-style ES module bundle (`/assets/index-DjXkBzPf.js` ≈ 973 KB, CSS ≈ 37 KB) + lazy scene chunks (`CountryFrance`, `CountryLuxembourg`, `CountryBelgium`, `Vespa`, `Skills`, `Html`, `Credits`, …) | network capture |
| 3D authoring | **Blender**; GLBs: `model.glb` (avatar/scene) 2.45 MB, `country-france.glb` 1.79 MB, `country-belgium.glb` 0.50 MB, `country-luxembourg.glb` 0.41 MB; Draco decoder (`draco_decoder.wasm`) | credits + HEAD requests + requests |
| Avatar / anims | **Ready Player Me** avatar, **Mixamo** animations (morph targets for face, actions: `action-drive`, `action-fly`, `action-slide`, `action-wait`) | credits + `Sebastien-*.js` chunk |
| Scrolling | **Virtual Scroll Handler** (custom wheel virtualisation) + momentum lib (`/vendors/momentum.min.js`) | credits + HTML |
| Mobile | **joystick-controller** virtual joystick | credits + CSS keyframes `joystickNotification` |
| Audio | `/sounds/theme.m4a` (1.47 MB loop) + SFX `buttonClick`, `buttonHover`, `whoosh`, `transition`, `breakpoint`, `skills`, `wind` | network capture |
| Type | **Zen Dots** (preloader/display, Google Fonts) + self-hosted **Radikal** (thin/light/regular woff2) | HTML `<link>`, CSS `@font-face` |
| Tracking | Google Analytics + Cloudflare Insights + cookie banner | page source |
| UI copy | `home / about / projects / contact`, `menu`, `sound`, `Scr ll`, `Credits`, `Thanks`, cookie text, START hints | DOM snapshot |

### 1.2 Experience flow observed

1. **Preloader (`#preloader`, light grey `#e4e4e4`):**
   - A 3D-rendered rider on a retro scooter, riding in place (wheels spin, scooter bounces), crossing a scrolling parallax silhouette of Paris monuments (`/image/city.png`, moving loop).
   - Giant faint counter `000 → 100` behind the rider (`<code>` + `.motorbike`).
   - Centre stack: animated line-art strip of landmarks/monuments (`preload-monuments.png` marquee), mauve **START** button (clip-path reveal), two lines: *"For the best experience"* / *"Turn your sound on / Switch to desktop"*.
   - Bottom strip: five award logos (Awwwards, FWA, CSSDA, Orpetron, WD Awards) + cookie consent bar.
   - On START: scooter rides off to the right, counter/city fade, button disabled, transition into the world (with `transition-enter.jpg` texture + whoosh).
2. **World (`/`, full-viewport canvas):**
   - Pastel golden-hour Paris: Seine river with sparkling water, arched stone bridge, Eiffel Tower, Ferris wheel, mansard buildings, street lamps, pennants, clouds, trees, hot-air balloon.
   - Third-person avatar (back to camera, hand on a railing) looking across the river; slight idle breathing animation.
   - HUD DOM over canvas:
     - centre title `Sébastien Lempens` + letter-spaced subtitle `creative web engineer` (`.cinematic-stripe.__html`, letter-by-letter reveal);
     - right rail: `menu` burger + `sound` 3-bar equaliser (`ui-nav`), toggles audio (mute/unmute);
     - centre-bottom `Scr ll` cursor pill (`.cursor-scroll` with animated blank letters);
     - no visible left rail until the journey starts; after entering, a left-side vertical list of 4 route emblems appears (`data-country-code`: `fr`, `frlux`, `luxbe`, `befr`, `data-title`: `home`, `about`, `projects`, `contact`).
3. **Scroll-driven journey:** wheel/touch scroll moves the avatar and camera through connected 3D regions (France → Luxembourg → Belgium → back), changing the world and the chapter (`home` → `about` → `projects` → `contact`). Each chapter has:
   - a cinematic title stripe (big display type, letter staggering),
   - world-space HTML panels (drei `Html`) pinned in 3D — e.g. `fr-description`, `frlux-description`, `fr-text`, skills items, project cards,
   - avatar actions (drive / fly / slide / wait), camera moves, section transitions (`transition-country.jpg` wipe, whoosh),
   - SFX and reactive audio (theme loop, breakpoint hits, skills sounds, wind).
4. **Menu overlay:** `home / about / projects / contact` navigation, opens from burger, switches chapter.
5. **Credits & Thanks:** in-world / overlay credits panel listing tools (Blender, Photoshop, R3F, drei, Zustand, Blockade Labs Skybox, Ready Player Me, Pixabay, Mixamo) and asset credits (Eiffel Tower, Gëlle Fra, car, etc.) with links.
6. **Mobile:** touch + virtual joystick, B&W desert/alternate visual ("the preloader tells visitors to switch to desktop / turn sound on").
7. **Performance profile:** heavy 3D payload (~6 MB GLB + 1.5 MB audio + 1 MB JS, lazy scene chunks, Draco).

### 1.3 Section titles found (reference)

`home` → `about` → `projects` → `contact`, plus `credits`, `skills` (inside about), preloader counter `000`.

---

## 2. What we keep from the current build

| Keep as-is | Reuse in clone |
|---|---|
| `src/data/profile.ts` (all résumé-verified content) | Content source for HUD panels (About, Skills, AI & ML, AI Agents, Experience, Education, Contact) |
| `shared/curated-projects.mjs`, `shared/github-core.mjs` | Project copy + eligibility + covers |
| `netlify/functions/github-projects.mts` (`/api/github-projects`) | Live GitHub library (filters, refresh, fallback snapshot) |
| `scripts/fetch-github.mjs`, `scripts/smoke-test.mjs`, prerender, Netlify config | Build pipeline + QA (tests will be extended for the 3D flow) |
| Current 2D experience | Kept as **`/classic`** accessible/no-WebGL fallback and SEO mirror — not deleted |

Everything in the visual layer (hero orb, editorial sections, Warm Signal palette, CSS) is **replaced** on the clone route.

---

## 3. Clone blueprint for Ganesh BM

### 3.1 Experience map

```
/  ──► Preloader (START)  ──► 3D World journey  ──► Credits overlay
                                   │
                                   ├─ Menu overlay (10 section links + Resume + socials)
                                   ├─ Sound toggle (ambient loop + SFX)
                                   ├─ Route dots (4 acts, bottom-left)
                                   └─ Project dialog + GitHub library + copy-email
/classic  ──► existing static 2D portfolio (fallback / reduced-motion / no-WebGL / "classic view")
```

**Six world stops** (reached by wheel, touch, keyboard, menu, or route dots) — **Karnataka journey: Bengaluru → Mysuru** (decided):

| # | Stop (`data-title`) | World zone | Cinematic stripe title | HUD content (from résumé only) | Covers sections |
|---|---|---|---|---|---|
| 00 | — | Preloader | `000 → 100` scooter ride | START + hint + proof strip | — |
| 01 | `home` | **Bengaluru** riverside promenade — avatar at the balustrade looking across the river to a Vidhana Soudha–style domed landmark, palace turrets, glass towers, metro viaduct, golden-hour sky | **GANESH BM** — *creative AI/ML engineer* | role line, 1-line pitch, availability, buttons: View Work · Résumé · GitHub | Hero / Introduction |
| 02 | `about` | **Bengaluru** — Cubbon-style garden courtyard with palace turrets behind | *Engineer, builder, curious mind* | short bio, location Bengaluru, 3 facts, "what I value" | About Me |
| 03 | `craft` | **Bengaluru** — tech corridor / observatory terrace with glass towers and a passing metro | *Tools for thinking machines* | 9 skill groups as floating cards; AI & ML capabilities; interactive 5-phase agent loop + 4-step pipeline | Technical Skills · AI & ML · AI Agent Development |
| 04 | `record` | Transition to **Mysuru** — Chamundi Hills silhouette, palace gateway, clock tower plaza at golden hour | *Built in the real world* | 3 experience entries; 2 degrees; certifications; achievements | Work Experience · Education |
| 05 | `work` | **Mysuru** — Mysore Palace forecourt & gardens; illuminated Indo-Saracenic palace, domes, arches, fountains, scooter parked | *Selected work* | 3 featured case studies (open dialog with gallery, stack, demo/repo links) + live GitHub library (status, refresh, language filters, 2 cards + CTA, fallback) | Featured Projects · GitHub Projects |
| 06 | `contact` | **Mysuru** rooftop at dusk — palace lit with Dasara-style warm bulbs, Chamundi Hills dark against a violet sky, departing scooter | *Let's build the next thing* | copy-email (aria-live), mailto, phone, LinkedIn, GitHub, résumé CTA | Contact |

**Four acts (route emblems, bottom-left)** — like the reference's 4 region icons, now labelled **Bengaluru → Mysuru**:

| Act code | Emblem (original SVG) | City | Stops | Reference analogue |
|---|---|---|---|---|
| `act-bengaluru` | Lotus / circuit mark | Bengaluru | 01 Home, 02 About | `fr` home |
| `act-craft` | Spark / node mark | Bengaluru | 03 Craft (Skills · AI/ML · Agents) | `frlux` about/skills |
| `act-mysuru` | Palace dome / flag mark | Mysuru | 04 Track record, 05 Work (Projects · GitHub) | `luxbe` projects |
| `act-close` | Paper plane mark | Mysuru | 06 Contact | `befr` contact |

Route dots jump to the act with a camera fly-through + transition texture wipe; the journey itself is a continuous scroll where stops 02 → 06 are sequential (wheel/touch/keyboard advances).

**Section → stop deep link map** (menu overlay lists all 10): Home → `home`; About → `about`; Skills / AI & ML / AI Agents → `craft` (sub-anchor highlights that card group); Experience / Education → `record`; Featured Projects / GitHub → `work`; Contact → `contact`.

### 3.2 Preloader clone (must feel identical in structure & timing)

- Full-viewport flat cool-grey stage (`#e4e4e4`); no gradients, no noise.
- Giant ghost counter `000 → 100` in display face, bottom-third behind the rider; real asset preload progress (GLB/audio/textures), eased.
- Centre: **original 3D-look scooter rider** (Ganesh avatar with backpack/laptop) riding in place, wheels rotating, subtle bounce → rides off right on START. Built in Blender (or reused in-world scooter model rendered through a tiny R3F canvas / pre-rendered PNG frames).
- Parallax looping skyline silhouette strip drifting behind the rider: **original Bengaluru/Mysuru landmarks** (Vidhana Soudha dome, Bangalore Palace turrets, clock tower, metro pillar, Cubbon trees, modern towers) — original SVG/PNG art, not the reference's `city.png`.
- Centre stack: line-art landmarks marquee above an original **START** pill (mauve-rose gradient `#8b7082 → #5c4655`, 3px radius, uppercase wide tracking), hint lines *"For the best experience"* / *"Turn your sound on / Switch to desktop"*, staged clip-path reveal sequence like the reference.
- Bottom strip: reference shows five borrowed award logos. **We do not have Ganesh's awards → replaced with a truthful proof strip** (monochrome lockups: `AI/ML ENGINEER`, `AI AGENT DEVELOPER`, `5 SHIPPED PROJECTS`, `3 LIVE DEMOS`) unless the user prefers it removed.
- Bottom: small consent row for audio & analytics-free notice (Accept / Mute & enter) — optional, see decisions.
- On START: unlock WebAudio (theme loop + click), scooter exit animation + light sweep/texture transition (original `transition-enter` texture) → world fades in with "cinematic stripe" title letter stagger. Total to world ≤ 4 s after click.
- Keyboard accessible (START is a real `<button>`), skippable with Enter/Space, skipped on `prefers-reduced-motion` (go straight to world or classic).

### 3.3 World & art direction — "Pastel Bengaluru, golden hour"

Match the reference's *mood*: warm rose/peach sky, soft lavender shadows, azure water, cream neoclassical buildings, lens haze, gentle bloom, low-poly stylised realism. Change the place to Ganesh's own:

- **Sky/atmosphere:** shader gradient sky dome (peach `#ffd7b8` horizon → rose `#e9a7b8` → periwinkle `#9c9fd6` zenith), drifting stylised clouds (instanced billboards), distant haze/fog, warm key light + lavender fill.
- **Water:** river shader (reflection gradient, sparkle noise, scrolling normal distortion), animated gulls, a passing boat, floating petals.
- **Promenade:** curved stone balustrade (instanced), old lamp posts with warm emissive bulbs, benches, flags/pennants string, stylised trees, a parked retro scooter.
- **Skyline across the river:** Vidhana Soudha–inspired domed neo-Dravidian landmark at centre, Bangalore Palace–inspired turrets to the right, modern glass towers cluster, metro viaduct with a moving purple train, observation wheel silhouette, water fountain, hot-air balloon.
- **Later zones:** palace garden courtyard, glass tech corridor/observatory with floating skill cards, metro bridge plaza, project "screen garden" plaza, rooftop evening skyline with city lights. All connected along one spline so scrolling never cuts.
- **Character:** Garage-built avatar (Ready Player Me customised or Blender low-poly) with mixamo-style idle/walk/drive animations. Back-to-camera start pose at the railing, mirrored from the reference's composition.
- **Palette tokens (clone-specific):** `--sky-peach #ffd7b8`, `--sky-rose #e9a7b8`, `--sky-lilac #9c9fd6`, `--stone #fff3e6`, `--ink-warm #4a3540`, `--mauve #8b7082`, `--mauve-deep #5c4655`, `--water #3f7fc4`. This is the clone palette — the old Warm Signal tokens stay only for `/classic`.

### 3.4 Interaction & motion spec

| Element | Behaviour |
|---|---|
| Scroll | Custom virtual scroll (wheel + touch + keyboard ↑↓/PgUp/PgDn/Home/End + Space) feeding a damped progress value 0→1 over the whole journey. No native scrollbar on `/`. `Scr ll` pill appears bottom-centre at home, fades after first scroll, returns at rest. |
| Camera | Catmull-Rom camera rail with per-stop framing + subtle handheld sway and pointer parallax (max 2°). Fly-through between acts (1.6 s, ease-in-out, whoosh + wipe texture). |
| Avatar path | Spline-aligned movement; walk cycle speed tied to scroll speed; idle breathing at stops; scooter ride for act transitions; wheel spin + motion blur-like lean. |
| Cinematic stripe | Centre overlay titles change per stop: letter-by-letter rise/blur reveal (stagger 25–35 ms), serif italic accent optional; auto-hides after 2.8 s or on scroll. |
| Menu | Fixed right rail: custom line burger + `menu`, equaliser bars + `sound`. Menu overlay slides in from right as an ink panel with 10 numbered links, résumé button, socials and "classic view" link. Esc/backdrop/burger closes; focus trapped and restored. |
| Route dots | Bottom-left vertical emblem list; active act highlighted; click flies the camera to that act; labels on hover/focus. |
| Project dialog | Reuses the accessible native `<dialog>` case-study sheet (gallery, highlights, stack, demo/repo links); opens from world project cards; focus trap + scroll lock + Esc/backdrop. |
| GitHub library | Live fetch through `/api/github-projects` as today; status dot + Refresh + language pills + 2 library cards + CTA + snapshot fallback notice/retry. Styled as glass/cream HUD cards in the world. |
| Sound | Right-rail toggle (3 animated bars). Starts ON after START (user gesture); ambient theme loop with soft fade per act; SFX for hover, click, start, scroll breakpoints, act transition, skills focus, contact success; mute persists for session. `prefers-reduced-motion` / `save-data` → audio off by default. |
| Cursor | Small custom cursor ring (fine pointers) growing on interactive elements; hidden on touch. |
| Reduced motion / no WebGL / low tier | `prefers-reduced-motion` → go straight to world without preloader/auto camera; low-power or `?classic=1` → `/classic`; a "Classic view" link is always available in the menu. |
| Loading | Preloader progress = real asset progress; world unlocks only after minimum scene ready; errors → friendly fallback card with "Open classic version" and "Retry". |

### 3.5 Responsive / mobile

- **Desktop ≥ 1200 px:** full experience as above.
- **Tablet 768–1199 px:** same world, reduced density, simplified clouds/windows, touch scroll, no pointer parallax.
- **Mobile ≤ 767 px:** portrait-friendly framing (camera FOV widened and re-aimed); touch-drag scroll + optional on-screen virtual joystick (reference behaviour) for free-roam look; HUD cards full-width bottom sheets; DPR capped 1; quality tier "low" (no shadows/bloom, fewer props); keep the "best on desktop / sound on" hint in the preloader.
- Audit at **375 / 390 / 768 / 1024 / 1440 / 1920**.

### 3.6 What is cloned vs. what is original

| Cloned (structure & feel) | Original to Ganesh (never copied) |
|---|---|
| Flow: preloader → 3D world → scroll journey → credits | All 3D models, textures, skybox, shaders, code |
| Layout: grey scooter preloader, centred START stack, award-strip slot, right menu/sound rail, `Scr ll` pill, route dots, cinematic stripe titles, in-world HUD panels, credits overlay | Rider/scooter design, landmarks, buildings, props, textures, preloader art |
| Mechanics: virtual scroll journey, avatar actions, act fly-through + wipe, audio-reactive UI, mobile joystick | Ambient theme + SFX files (royalty-free), audio mix |
| Mood: pastel golden-hour city, pastel-on-cream HUD, wide-tracked display title | Copy, résumé content, project data, email/links, name/monogram |
| — | **Not copied:** "Sébastien Lempens", his photo/avatar, awards logos, case-study text, music, GLBs, textures, fonts (we license/use our own), analytics IDs |

Deliberate deviations that protect Ganesh: no fake award logos; no copied owner name; no analytics without consent; accessible fallback and SEO content.

---

## 4. Technical architecture

```
src/
├── main.tsx                 # route: / → clone experience, /classic or ?classic=1 → existing 2D site
├── clone/
│   ├── CloneApp.tsx         # top-level state machine (preloader → world → credits)
│   ├── store.ts             # Zustand: phase, act, stop, progress, soundOn, quality, menuOpen, activeProject
│   ├── scroll/useJourney.ts # virtual scroll (wheel/touch/keys) → damped progress + stop triggers
│   ├── audio/AudioEngine.ts # WebAudio: theme loop, SFX pool, fades, mute, session persistence
│   ├── preloader/Preloader.tsx  # grey stage, counter, scooter, skyline strip, START, proof strip
│   ├── world/
│   │   ├── World.tsx        # <Canvas> + lights + fog + adaptive DPR
│   │   ├── Sky.tsx, Clouds.tsx, River.tsx, Promenade.tsx
│   │   ├── Skyline.tsx      # Vidhana-style dome, palace turrets, towers, metro, wheel, balloon
│   │   ├── Zones.tsx        # palace garden, tech corridor, metro plaza, project plaza, rooftop
│   │   ├── Avatar.tsx       # GLB + animation mixer + path follower
│   │   ├── CameraRig.tsx    # rail, stops, act fly-through, sway, pointer parallax
│   │   ├── Holograms.tsx    # in-world panels (drei Html) for skills / AI / agents / projects
│   │   └── Quality.ts       # tier detection (cores, DPR, save-data, WebGL2)
│   ├── hud/
│   │   ├── Stripe.tsx, NavRail.tsx, RouteDots.tsx, MenuOverlay.tsx, ScrollPill.tsx
│   │   ├── Panels: HomePanel, AboutPanel, CraftPanel, RecordPanel, WorkPanel, ContactPanel, CreditsPanel
│   │   ├── ProjectDialog.tsx (ported), GitHubLibrary.tsx (ported), AgentLoop.tsx (ported)
│   └── fallback/WebGLGate.tsx, ErrorCard.tsx
├── data/profile.ts, hooks/useGitHub.ts, lib/*  (shared with classic)
public/
├── clone/
│   ├── models/  avatar.glb, scooter.glb, rider.glb, world/*.glb
│   ├── textures/ sky.jpg, transition-enter.jpg, transition-act.jpg, grain.png
│   ├── audio/   theme.m4a, click.mp3, hover.mp3, whoosh.mp3, transition.mp3, breakpoint.mp3, skills.mp3, wind.mp3
│   └── images/  preloader rider render, skyline strip, emblems, og-world.jpg
└── classic (built from existing src via route switch or separate entry)
```

**Stack additions:** `zustand`, `@react-three/drei` (drei helpers: `Html`, `useGLTF`, `useAnimations`, `Instances`, `Billboard`, `Sparkles`), `three-stdlib` (GLTFLoader/Draco as needed), optional `@react-three/postprocessing` only if budget allows (else tone-mapped shader glow). Already have `three`, `@react-three/fiber`, `gsap`, `lenis` (Lenis optional; custom virtual scroll preferred for parity).

**Asset compression:** GLB → `gltf-transform` (Draco or Meshopt + WebP textures) or Blender export with Draco; target budgets: preloader critical ≤ 350 KB; scene chunks lazy; total 3D payload ≤ 6 MB over the wire; audio ≤ 1.8 MB; initial JS ≤ 350 KB gzip (three + fiber in an async world chunk after preloader; the preloader shell is lightweight DOM/2D).

**Fallbacks:** no WebGL2 / context lost → ErrorCard with classic link; reduced motion → reduced camera/idle only + no preloader; GitHub API failure → bundled snapshot; slow network → skeleton cards; audio blocked → silent + toggle shows off.

**Netlify:** unchanged — static `dist` + `/api/github-projects` function + headers; large model files cached for a week (`/clone/models/*`), hashed JS immutable; function untouched.

**Testing:** update `scripts/smoke-test.mjs` into `smoke-test-clone.mjs` + keep classic smoke test: preloader appears → START → world canvas alive (WebGL context present, frame rendered), HUD stops reachable via wheel/keys/menu, all 10 sections present in DOM/HUD, project dialog, GitHub live + fallback, copy-email, menu a11y, route dots, audio toggle state, no console errors, overflow checks at 6 widths, reduced-motion, no-WebGL fallback. Add screenshots per stop + pixel-diff sanity against captured reference frames (structure/mood, not owner content).

---

## 5. Asset plan

| Asset | How | Needs |
|---|---|---|
| Avatar (walk/idle/drive) | Ready Player Me GLB customised for Ganesh (free) + animation GLBs (Mixamo via user's Adobe account, or Ready Player Me animation library / free CC0 rigs); fallback: Blender-built stylised low-poly character | Blender MCP preferred; user may download Mixamo clips |
| Scooter + preloader rider | Blender: stylised retro scooter; rider posed for preloader; export GLB + transparent PNG render (or pre-render a 24-frame ride loop) | **Blender MCP** |
| World kit | Blender Python procedural low-poly buildings/landmarks/props (dome palace, turrets, towers, bridge, lamps, trees, metro, train, boat, balloon, benches) → GLBs (Draco) | **Blender MCP** (or pure Three.js primitives fallback) |
| Sky / textures | Procedural shader sky + Poly Haven CC0 HDRI/textures (via Blender MCP) or hand-generated | Blender MCP optional |
| Preloader strip art | Original SVG line-art landmark strip + silhouette skyline PNG (generated from our models / vector) | sharp + code |
| Audio | Pixabay/Pexels royalty-free ambient track + SFX (click, hover, whoosh, transition, breakpoint, skills, wind) | Free downloads (no key) |
| Emblems / icons | Original SVG (lotus, spark, tower, plane) | code |
| OG image | Render of the world's home shot | prerender/sharp |

**Licensing guardrails:** only CC0/CC-BY/royalty-free assets; CC-BY credits shown in the Credits panel (as the reference does). No assets, audio or models pulled from the reference site.

---

## 6. Build phases & acceptance criteria

| Phase | Deliverable | Done when |
|---|---|---|
| **0. Recon & plan** ✅ | this file + evidence in `.playwright-mcp/ref-recon/`, `replica/screens/ref-*` | approved by user |
| **1. Foundations** (branch `clone-3d`) | deps (`zustand`, `drei`), Zustand store, asset folders, `/classic` split routing, build scripts, audio engine skeleton, quality tier util | `npm run build` green; `/classic` unchanged; classic smoke test green |
| **2. Preloader clone** | grey stage, counter 000→100, scooter rider + wheel spin, skyline parallax strip, landmark marquee, START, hints, proof strip, START exit + transition | side-by-side with `ref-01/02` matches layout/mood/timing; keyboard + reduced-motion paths work; critical payload ≤ 350 KB |
| **3. World blockout** | sky, clouds, river, promenade, bridge, skyline landmarks, plaza zones, lights, fog, golden-hour grade | home shot reads as the same genre as `ref-03-started` with Ganesh's Bengaluru landmarks; ≥ 50 fps at 1440p on a mid GPU tier / stable in SwiftShader; no console errors |
| **4. Avatar, camera, scroll** | avatar GLB + idle/walk/drive, avatar path, camera rail + stop framing, virtual scroll (wheel/touch/keys), act fly-through + wipe, route dots | full journey 01→06 reachable by wheel, touch, keyboard and menu; stops land on the right framing; no stuck states |
| **5. HUD & content** | stripe titles, nav rail (menu/sound), all six stop panels with 10 résumé sections, skills/AI/agents interactive cards, project dialog, live GitHub library, contact copy-email, credits, résumé | every résumé fact present, all repo/demo links work, GitHub live + fallback verified, dialogs/menus accessible, 95+ checks pass |
| **6. Audio & SFX** | theme loop + 7 SFX, toggle, hover/click/transition/breakpoint hooks, session mute, fade per act | audio starts after START, toggle updates bars/label/aria-pressed, no console/autoplay errors, mobile safe |
| **7. Mobile & adaptive** | touch scroll, virtual joystick (look/roam) or equivalent, bottom-sheet HUD, low tier, portrait framing | 375/390/768/1024/1440/1920 screenshots clean, no overflow, usable on touch emulation |
| **8. QA, performance, SEO, a11y** | extended smoke test, prerender/SEO for `/` + `/classic`, JSON-LD, OG render, Lighthouse run, reduced-motion, no-WebGL fallback, context-loss recovery, README | 0 console errors, budgets met, smoke green local + live, no-WebGL and keyboard journeys complete |
| **9. Deploy & swap** | push `clone-3d` → Netlify preview deploy → user review → merge `main` → production deploy | live URL serves clone, `/api/github-projects` live (5 projects), `/classic` fallback reachable, docs updated |

Order of work after approval: **1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9**, with screenshots at each phase for your review. First 3D preview (preloader + world home) at the end of Phase 3.

---

## 7. MCPs, skills & tools

### Already available
- **Playwright MCP** (browser automation, screenshots) + `playwright-core` — used for the teardown already.
- **SearXNG** (web search) and webfetch — used for this recon (`websearch` is out of credits; SearXNG works).
- **GitHub MCP**, **Netlify MCP**, **sharp**, **Python 3.12**.
- **No Blender** installed on this machine yet.

### What I need you to add (you offered)

**1. Blender + MCP for Blender** — *this is what you meant by "blunder mcp"*
- Install **Blender 4.x/5.x** (LTS): https://www.blender.org/download/
- MCP server: **https://github.com/ahujasid/mcp-for-blender** (formerly `blender-mcp`; package `mcp-for-blender`, 41.9k★)
- Windows one-shot setup (installs `uv`, the addon and config): `irm https://www.mcp-for-blender.com/install.ps1 | iex` — or manually:
  ```
  winget install --id=astral-sh.uv -e
  uvx mcp-for-blender setup
  ```
- OpenCode MCP entry:
  ```json
  "mcp": {
    "blender-mcp": {
      "type": "local",
      "command": ["uvx", "mcp-for-blender"],
      "enabled": true,
      "environment": { "BLENDER_HOST": "localhost", "BLENDER_PORT": "9876" }
    }
  }
  ```
- Then restart OpenCode, **open Blender**, sidebar `N` → **MCP for Blender** tab → start the server. Keep Blender open while I model/export. (Optional: a Poly Pizza API key + Poly Haven toggle for CC0 assets; AI generators like Tripo/Meshy are paid and not required.)

**2. Optional — Firecrawl MCP (only if you want the top clone skill to work)**
- Server: https://github.com/firecrawl/firecrawl-mcp-server (needs a Firecrawl API key), skill `firecrawl/firecrawl-workflows@firecrawl-website-design-clone` (34.1K installs).
- Not required — my Playwright teardown already gives DOM, CSS, network, chunk names and asset sizes.

**3. Optional — Chrome DevTools MCP** for real-GPU performance traces: https://github.com/ChromeDevTools/chrome-devtools-mcp
- Not required — Playwright MCP covers functional QA.

**4. Not needed:** image-gen MCP (previous attempt had empty balance), analytics, payment, database MCPs.

### Skills found (need your OK before install)
Per the skills registry (`npx skills find`), verified counts:
| Skill | Installs | Source | Verdict |
|---|---|---|---|
| `firecrawl-website-design-clone` | 34.1K | firecrawl/firecrawl-workflows | Good design-token/evidence workflow, needs Firecrawl |
| `clone-website` | 2.8K | julianromli/ai-skills | Pixel-clone foreman workflow; useful process checklist |
| `awwwards-animations` | 3.7K | devmartinese/awwwards-animations-skill | Awwwards-style motion patterns; useful for phase 2–5 |
| `blender-web-pipeline` | 5.1K | freshtechbro/claudedesignskills | Blender → web pipeline; useful with Blender MCP |
| `gsap-scrolltrigger` | 3.7K | freshtechbro/claudedesignskills | Only if we keep GSAP for HUD reveals |

Install command example (after you confirm): `npx skills add devmartinese/awwwards-animations-skill@awwwards-animations`. The built-in `replica-*` skills + new `plan.md` already cover a lot; installing the four above is optional, not blocking.

---

## 8. Risks & mitigations

| Risk | Mitigation |
|---|---|
| 3D scope is 10× the first build | Phased plan; world blockout delivered first for early visual check; reuse data/GitHub/backend; procedural kit + instancing |
| Headless QA can't render the reference world reliably (SwiftShader) | Real-browser check via your local Chrome (GPU) + screenshot review; Playwright used for logic/DOM/canvas presence; manual look check by you on preview URL |
| Performance on laptops/phones | Quality tiers, DPR caps, lazy chunks, Draco, instancing, no heavy postprocessing by default, budgets per phase |
| Asset licensing | Only original/CC0/royalty-free; CC-BY credits in Credits panel; no reference assets |
| Audio autoplay blocking | Start button is the gesture; audio engine resumes on first interaction; mute toggle always visible |
| Losing the existing working site | Work on branch `clone-3d` and Netlify preview; production swap only after approval; `/classic` keeps the current experience reachable |
| "Blunder/Blender MCP" not configured in time | Fallback: fully procedural Three.js world + original low-poly avatar built in code; preloader as SVG/CSS; clone still ships, Blender just raises fidelity |
| Similarity/takedown concerns | Clone mechanics/mood, never owner identity/assets/awards/music/code |

---

## 9. Decisions

**Answered by the user (2026-12-27):**
1. **World theme:** pastel golden-hour **Bengaluru → Mysuru** journey. Mysuru is included as the second half of the world (palace forecourt, Dasara-lit dusk rooftop, Chamundi Hills silhouette, palace gateway, clock tower plaza).
2. **Blender MCP:** **YES — needed.** User is adding Blender + MCP for Blender (https://github.com/ahujasid/mcp-for-blender). It will be used for the scooter rider, avatar polish, Mysore Palace / Vidhana Soudha / landmark GLBs and props. A procedural Three.js fallback keeps the build moving if the connection is delayed.

**Proceeding with the recommended defaults unless the user says otherwise:**
3. **Preloader award strip:** replaced with Ganesh's real proof badges (no borrowed or third-party awards).
4. **Title lockup:** "GANESH BM — creative AI/ML engineer".
5. **Old Warm Signal site:** kept as `/classic` fallback; clone built on branch `clone-3d`; production stays live until the clone passes review.
6. **Audio:** royalty-free ambient track + SFX, starts after START, sound toggle on the rail, session mute.
7. **Avatar:** Ready Player Me-style stylised avatar (user can send a headshot later to personalise).
8. **Review gate:** preview URL after Phase 3 (preloader + world home shot), then continue phases 4–9.

---

## 10. First moves once you confirm

1. Create branch `clone-3d`; keep `main` production untouched.
2. Add `zustand` + `drei`; scaffold `src/clone/` + `/classic` split.
3. Build preloader (Phase 2) and world home blockout (Phase 3) with original assets (Blender if available, procedural fallback if not).
4. Deploy branch preview to Netlify → you check the preloader + first world shot → continue phases 4–9.
