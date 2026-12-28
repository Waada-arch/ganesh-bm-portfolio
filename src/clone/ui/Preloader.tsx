import { useEffect, useRef, useState } from "react";
import { audioEngine } from "../audio/AudioEngine";
import { PROOF_BADGES } from "../data";
import { useCloneStore } from "../store";
import ScooterSvg from "./ScooterSvg";

const EASE = (t: number) => 1 - Math.pow(1 - t, 3);

function SkylineSvg() {
  return (
    <svg className="preloader__skyline-svg" viewBox="0 0 1600 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="currentColor">
        {/* ground */}
        <rect x="0" y="300" width="1600" height="40" />
        {/* left apartment blocks */}
        <rect x="20" y="214" width="70" height="88" />
        <rect x="96" y="244" width="46" height="58" />
        <rect x="148" y="180" width="80" height="122" />
        <rect x="160" y="164" width="56" height="18" />
        <rect x="236" y="226" width="52" height="76" />
        {/* metro viaduct */}
        <rect x="292" y="196" width="210" height="10" />
        <rect x="314" y="204" width="12" height="98" />
        <rect x="384" y="204" width="12" height="98" />
        <rect x="452" y="204" width="12" height="98" />
        <rect x="326" y="162" width="138" height="30" rx="12" />
        <rect x="338" y="169" width="24" height="12" rx="4" opacity="0.35" />
        <rect x="372" y="169" width="24" height="12" rx="4" opacity="0.35" />
        <rect x="406" y="169" width="24" height="12" rx="4" opacity="0.35" />
        {/* tree clusters */}
        <circle cx="516" cy="268" r="34" />
        <circle cx="544" cy="282" r="26" />
        <circle cx="490" cy="286" r="24" />
        <rect x="534" y="280" width="8" height="22" />
        {/* Vidhana-style domed landmark */}
        <rect x="590" y="222" width="290" height="80" />
        <rect x="574" y="238" width="26" height="64" />
        <rect x="870" y="238" width="26" height="64" />
        <rect x="612" y="206" width="246" height="18" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <rect key={i} x={626 + i * 21} y="218" width="8" height="18" />
        ))}
        <rect x="676" y="186" width="118" height="22" />
        <rect x="700" y="170" width="70" height="18" />
        <path d="M692 172 Q735 112 778 172 Z" />
        <rect x="729" y="102" width="12" height="26" />
        <circle cx="735" cy="98" r="7" />
        <path d="M604 206 l14 -22 14 22 z" />
        <path d="M838 206 l14 -22 14 22 z" />
        {/* Bangalore Palace-style turrets */}
        <rect x="936" y="238" width="158" height="64" />
        <rect x="980" y="198" width="70" height="104" />
        <path d="M980 200 L1015 142 L1050 200 Z" />
        <rect x="936" y="214" width="34" height="88" />
        <path d="M930 216 L953 166 L976 216 Z" />
        <rect x="1060" y="222" width="34" height="80" />
        <path d="M1054 224 L1077 170 L1100 224 Z" />
        <rect x="1082" y="258" width="66" height="44" />
        {/* clock tower */}
        <rect x="1180" y="250" width="58" height="52" />
        <rect x="1190" y="198" width="38" height="54" />
        <rect x="1184" y="186" width="50" height="14" />
        <circle cx="1209" cy="222" r="13" opacity="0.35" />
        <rect x="1206" y="172" width="6" height="18" />
        <path d="M1190 188 Q1209 150 1228 188 Z" />
        {/* tech towers right */}
        <rect x="1262" y="170" width="62" height="132" />
        <rect x="1332" y="210" width="44" height="92" />
        <rect x="1386" y="144" width="72" height="158" />
        <rect x="1398" y="128" width="48" height="14" />
        <rect x="1466" y="202" width="52" height="100" />
        <rect x="1530" y="238" width="50" height="64" />
        {/* more trees / lamps */}
        <circle cx="1218" cy="286" r="24" />
        <circle cx="1320" cy="292" r="2" />
        <rect x="1164" y="278" width="4" height="24" />
        <circle cx="1166" cy="272" r="8" />
      </g>
    </svg>
  );
}

const LANDMARK_ICONS = [
  // domed civic building
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 42h80M14 42V28h68v14M22 28V16h52v12M30 16V9h36v7" />
        <path d="M48 9c-9 0-14 4-14 4M48 9c9 0 14 4 14 4M48 2v7" />
        <path d="M28 42V32M38 42V32M48 42V32M58 42V32M68 42V32" />
        <circle cx="48" cy="4" r="1.5" />
      </g>
    </svg>
  ),
  // palace turrets
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 42h80M16 42V26h14v16M66 42V26h14v16M32 42V20h32v22" />
        <path d="M16 26V14M30 26V14M66 26V14M80 26V14M32 20l8-12 8 12M48 20l8-12 8 12" />
        <path d="M22 42V34M74 42V34M40 42V32M56 42V32" />
      </g>
    </svg>
  ),
  // garden tree + bench
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 42h80M34 42V28M34 34c-8 0-12-5-12-11s6-11 12-11 12 5 12 11-4 11-12 11Z" />
        <path d="M34 24c6-1 10-5 11-10M60 42V32M72 42V32M56 32h20M56 36h20" />
      </g>
    </svg>
  ),
  // gateway arch
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 42h84M18 42V20h12v22M66 42V20h12v22M18 20h12M66 20h12" />
        <path d="M30 24c0-11 8-18 18-18s18 7 18 18M36 24c0-7 5-12 12-12s12 5 12 12" />
        <path d="M44 42V30c0-3 4-3 4 0v12M48 6V2M22 20l3-7 3 7M68 20l3-7 3 7" />
      </g>
    </svg>
  ),
  // clock tower
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 42h80M36 42V20h24v22M32 20h32M38 20V10h20v10M44 10V4h8v6M48 2v2" />
        <circle cx="48" cy="27" r="6" />
        <path d="M48 23v4l3 2M42 42V36M54 42V36" />
      </g>
    </svg>
  ),
  // hills + temple
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 42h88M10 42c8-16 18-25 30-25 8 0 14 4 20 11 5-4 10-6 14-6 7 0 12 8 16 20" />
        <path d="M38 30V22h10v8M36 22l7-8 7 8M43 14V9M58 34V27h8v7M56 27l6-6 6 6" />
      </g>
    </svg>
  ),
  // retro scooter
  (key: number) => (
    <svg key={key} viewBox="0 0 96 48" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="35" r="8" />
        <circle cx="72" cy="35" r="8" />
        <path d="M24 35h12l6-12h14l6-10h10M42 23h-12M72 35 64 21M62 13h10M8 35h8" />
        <path d="M46 23c6-4 12-4 16 0" />
      </g>
    </svg>
  )
];

const MARQUEE_ICONS = [...LANDMARK_ICONS, ...LANDMARK_ICONS];

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const startRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1650;
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const next = Math.round(EASE(raw) * 100);
      setProgress((prev) => (prev === next ? prev : next));
      if (raw < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        const fonts = document.fonts?.ready ?? Promise.resolve();
        const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 650));
        void Promise.race([fonts, timeout]).then(() => setReady(true));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => startRef.current?.focus({ preventScroll: true }), 420);
    return () => window.clearTimeout(timer);
  }, [ready]);

  const enter = (mute: boolean) => {
    if (exiting || !ready) return;
    setExiting(true);
    const store = useCloneStore.getState();
    if (mute) store.setSoundOn(false);
    void audioEngine.start();
    audioEngine.setEnabled(!mute && store.soundOn);
    audioEngine.sfx("click");
    window.setTimeout(() => audioEngine.sfx("transition"), 300);
    window.setTimeout(() => audioEngine.sfx("whoosh"), 760);
    window.setTimeout(() => {
      useCloneStore.getState().startWorld();
    }, 1650);
  };

  const counter = String(progress).padStart(3, "0");

  return (
    <section
      id="preloader"
      className={`preloader${ready ? " is-ready" : ""}${exiting ? " is-exiting" : ""}`}
      aria-label="Portfolio preloader"
    >
      <div className="preloader__skyline" aria-hidden="true">
        <div className="preloader__skyline-track">
          <SkylineSvg />
          <SkylineSvg />
        </div>
      </div>
      <div className="preloader__sun" aria-hidden="true" />

      <header className="preloader__brand">
        <span className="preloader__monogram">GB</span>
        <span className="preloader__brand-text">
          Ganesh BM
          <small>Bengaluru → Mysuru</small>
        </span>
      </header>

      <div className="preloader__counter" aria-hidden="true">
        <code>{counter}</code>
      </div>

      <div className="preloader__stage">
        <div className="preloader__rider" aria-hidden="true">
          <ScooterSvg />
        </div>
      </div>

      <div className="preloader__enter">
        <div className="preloader__marquee" aria-hidden="true">
          <div className="preloader__marquee-track">
            {MARQUEE_ICONS.map((render, i) => (
              <span className="preloader__marquee-item" key={i}>
                {render(i)}
              </span>
            ))}
          </div>
        </div>

        <button
          ref={startRef}
          type="button"
          className="preloader__start"
          onClick={() => enter(false)}
          disabled={!ready || exiting}
          aria-label={ready ? "Start the journey with sound" : `Loading, ${progress} percent`}
        >
          <span className="preloader__start-label">{ready ? "START" : `LOADING ${counter}`}</span>
          <span className="preloader__start-shine" aria-hidden="true" />
        </button>

        <p className="preloader__hint">
          <span className="preloader__hint-strong">For the best experience</span>
          <span>Turn your sound on · Switch to desktop</span>
        </p>
        <p className="preloader__status mono" role="status" aria-live="polite">
          {exiting ? "Starting the engine…" : ready ? "Ready when you are" : `Warming up the golden hour · ${progress}%`}
        </p>
      </div>

      <footer className="preloader__bottom">
        <ul className="preloader__proof" aria-label="At a glance">
          {PROOF_BADGES.map((badge) => (
            <li key={badge.mark} title={badge.title} className="preloader__proof-item">
              <span className="preloader__proof-mark">{badge.mark}</span>
              <span className="preloader__proof-lines">
                {badge.lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <div className="preloader__consent">
          <p>Original visuals and soundtrack. No trackers, no cookies — just the ride.</p>
          <div className="preloader__consent-actions">
            <button type="button" onClick={() => enter(true)} disabled={!ready || exiting}>
              Mute &amp; enter
            </button>
            <button type="button" className="is-primary" onClick={() => enter(false)} disabled={!ready || exiting}>
              Accept &amp; ride
            </button>
          </div>
        </div>
      </footer>

      <div className="preloader__wipe" aria-hidden="true" />
    </section>
  );
}
