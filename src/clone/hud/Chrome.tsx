import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ACTS, STOPS } from "../data";
import { useCloneStore } from "../store";
import { audioEngine } from "../audio/AudioEngine";
import { ArrowDown } from "../../components/Icons";

/* ------------------------------- route emblems ------------------------------ */

function Emblem({ icon, size = 24 }: { icon: (typeof ACTS)[number]["icon"]; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true
  };
  if (icon === "lotus") {
    return (
      <svg {...common}>
        <path d="M16 25c-5.4 0-9.6-2.7-12-7 3.4-.5 6.4.5 8.6 3" />
        <path d="M16 25c5.4 0 9.6-2.7 12-7-3.4-.5-6.4.5-8.6 3" />
        <path d="M16 25c-3-3.2-4.4-7.2-4-12 3 2 4.8 5 5.2 9" />
        <path d="M16 25c3-3.2 4.4-7.2 4-12-3 2-4.8 5-5.2 9" />
        <path d="M16 25c-.8-4.6-.2-9 1.8-13.4 2 4.4 2.6 8.8 1.8 13.4" />
        <path d="M16 25c-.8-4.6-1.8-8.2-3.8-12.6" opacity="0.45" />
        <path d="M9 27.5c4.8 1.2 9.2 1.2 14 0" />
      </svg>
    );
  }
  if (icon === "spark") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="3.2" />
        <path d="M16 4v5.4M16 22.6V28M4 16h5.4M22.6 16H28M7.5 7.5l3.8 3.8M20.7 20.7l3.8 3.8M24.5 7.5l-3.8 3.8M11.3 20.7l-3.8 3.8" />
        <circle cx="16" cy="4" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="16" cy="28" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="4" cy="16" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="28" cy="16" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (icon === "palace") {
    return (
      <svg {...common}>
        <path d="M4 27h24M6 27V17h20v10M9 17V11h14v6M12 11V8.5h8V11" />
        <path d="M16 8.5C13.6 8.5 12 7 12 5c2.4 0 4 1 4 3.5ZM16 8.5C18.4 8.5 20 7 20 5c-2.4 0-4 1-4 3.5Z" />
        <path d="M16 4V2M11 27v-5M16 27v-6M21 27v-5M6 17h20" />
        <path d="M7 14.5 9 12l2 2.5M21 14.5 23 12l2 2.5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M3.5 13.5 28 4 19 27.5l-5.2-9.6L3.5 13.5Z" />
      <path d="m13.8 17.9 8-8.2M13.8 17.9l-.6 6 3.5-3.6" opacity="0.7" />
    </svg>
  );
}

/* -------------------------------- route dots -------------------------------- */

export function RouteDots() {
  const activeStop = useCloneStore((s) => s.activeStop);
  const targetStop = useCloneStore((s) => s.targetStop);
  const goToStop = useCloneStore((s) => s.goToStop);
  const activeAct = STOPS[activeStop]?.act ?? 0;
  const targetAct = STOPS[targetStop]?.act ?? 0;

  return (
    <nav className="clone-route" aria-label="Journey acts">
      <span className="clone-route__line" aria-hidden="true" />
      {ACTS.map((act, index) => {
        const active = activeAct === index;
        const pending = targetAct === index;
        return (
          <button
            key={act.id}
            type="button"
            className={`clone-route__btn${active ? " is-active" : ""}${pending ? " is-pending" : ""}`}
            data-country-code={act.code.toLowerCase()}
            data-title={act.label.toLowerCase()}
            aria-label={`${act.label}: ${act.sub}`}
            aria-current={active ? "step" : undefined}
            onClick={() => {
              audioEngine.sfx("click");
              goToStop(act.stop);
            }}
            onMouseEnter={() => audioEngine.sfx("hover")}
          >
            <span className="clone-route__emblem">
              <Emblem icon={act.icon} />
            </span>
            <span className="clone-route__tip" aria-hidden="true">
              <small>
                {String(index + 1).padStart(2, "0")} · {act.city}
              </small>
              <strong>{act.label}</strong>
              <span>{act.sub}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/* --------------------------------- nav rail --------------------------------- */

export function NavRail() {
  const soundOn = useCloneStore((s) => s.soundOn);
  const menuOpen = useCloneStore((s) => s.menuOpen);
  const setMenuOpen = useCloneStore((s) => s.setMenuOpen);
  const setSoundOn = useCloneStore((s) => s.setSoundOn);

  const toggleSound = async () => {
    const next = !useCloneStore.getState().soundOn;
    if (next) {
      await audioEngine.start();
    }
    setSoundOn(next);
    audioEngine.sfx("click");
  };

  return (
    <div className="clone-rail" role="group" aria-label="Experience controls">
      <button
        type="button"
        className={`clone-rail__btn clone-rail__sound${soundOn ? " is-on" : " is-off"}`}
        onClick={() => void toggleSound()}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Sound on — click to mute" : "Sound off — click to unmute"}
        onMouseEnter={() => audioEngine.sfx("hover")}
      >
        <span className="clone-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="clone-rail__label mono">sound</span>
      </button>
      <span className="clone-rail__sep" aria-hidden="true" />
      <button
        id="clone-menu-toggle"
        type="button"
        className="clone-rail__btn clone-rail__menu"
        onClick={() => {
          audioEngine.sfx("click");
          setMenuOpen(!menuOpen);
        }}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        onMouseEnter={() => audioEngine.sfx("hover")}
      >
        <span className="clone-burger" aria-hidden="true">
          <i />
          <i />
        </span>
        <span className="clone-rail__label mono">menu</span>
      </button>
    </div>
  );
}

/* ------------------------------- locator badge ------------------------------ */

export function Locator() {
  const activeStop = useCloneStore((s) => s.activeStop);
  const stop = STOPS[activeStop] ?? STOPS[0];
  return (
    <div className="clone-locator" aria-live="polite">
      <span className="clone-locator__mono">GB</span>
      <span className="clone-locator__text">
        <strong>
          {stop.index} / {String(STOPS.length).padStart(2, "0")} · {stop.label}
        </strong>
        <small>{stop.city}, Karnataka</small>
      </span>
    </div>
  );
}

/* -------------------------------- scroll pill ------------------------------- */

export function ScrollPill() {
  const activeStop = useCloneStore((s) => s.activeStop);
  const targetStop = useCloneStore((s) => s.targetStop);
  const travel = useCloneStore((s) => s.travel);
  const menuOpen = useCloneStore((s) => s.menuOpen);
  const creditsOpen = useCloneStore((s) => s.creditsOpen);
  const activeProject = useCloneStore((s) => s.activeProject);
  const goToStop = useCloneStore((s) => s.goToStop);
  const hasScrolled = useCloneStore((s) => s.hasScrolled);

  const visible = activeStop === 0 && targetStop === 0 && !travel && !menuOpen && !creditsOpen && !activeProject;
  return (
    <button
      type="button"
      className={`clone-scroll${visible ? " is-visible" : ""}${hasScrolled ? " is-returning" : ""}`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        audioEngine.sfx("click");
        goToStop(1);
      }}
    >
      <span className="clone-scroll__word">
        Scr<span className="clone-scroll__blank">o</span>ll
      </span>
      <span className="clone-scroll__arrow" aria-hidden="true">
        <ArrowDown size={15} />
      </span>
    </button>
  );
}

/* ----------------------------- cinematic stripe ----------------------------- */

const STRIPE_HOLD_MS = 3400;

export function Stripe() {
  const activeStop = useCloneStore((s) => s.activeStop);
  const targetStop = useCloneStore((s) => s.targetStop);
  const travel = useCloneStore((s) => s.travel);
  const stripeKey = useCloneStore((s) => s.stripeKey);
  const menuOpen = useCloneStore((s) => s.menuOpen);
  const creditsOpen = useCloneStore((s) => s.creditsOpen);
  const activeProject = useCloneStore((s) => s.activeProject);
  const reducedMotion = useCloneStore((s) => s.reducedMotion);
  const [shown, setShown] = useState(true);
  const [renderId, setRenderId] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const stop = STOPS[activeStop] ?? STOPS[0];
  const settled = !travel && activeStop === targetStop;
  const overlayOpen = menuOpen || creditsOpen || Boolean(activeProject);

  useEffect(() => {
    if (!settled || overlayOpen) {
      setShown(false);
      return undefined;
    }
    setShown(true);
    setRenderId((n) => n + 1);
    const timer = window.setTimeout(() => setShown(false), STRIPE_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [activeStop, stripeKey, settled, overlayOpen]);

  const titleLines = useMemo(() => stop.stripe, [stop]);

  // Shrink any headline line that is wider than the stripe so words never break.
  useLayoutEffect(() => {
    let cancelled = false;
    const fit = () => {
      const box = boxRef.current;
      if (!box) return;
      const lines = Array.from(box.querySelectorAll<HTMLElement>(".cinematic-stripe__title"));
      for (const line of lines) line.style.fontSize = "";
      const avail = box.clientWidth;
      if (!avail) return;
      for (const line of lines) {
        const width = line.scrollWidth;
        if (width > avail + 1) {
          const size = parseFloat(window.getComputedStyle(line).fontSize) || 60;
          const next = Math.max(20, size * (avail / width) * 0.97);
          line.style.fontSize = `${next.toFixed(2)}px`;
        }
      }
    };
    fit();
    let raf = requestAnimationFrame(fit);
    const fonts = document.fonts;
    if (fonts?.ready) {
      void fonts.ready.then(() => {
        if (cancelled) return;
        fit();
        raf = requestAnimationFrame(fit);
      });
    }
    window.addEventListener("resize", fit);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, [activeStop, renderId, settled, overlayOpen]);

  return (
    <div
      ref={boxRef}
      className={`cinematic-stripe${shown && settled && !overlayOpen ? " is-visible" : ""}`}
      aria-hidden={!(shown && settled && !overlayOpen)}
      data-title={stop.id}
    >
      <p className="cinematic-stripe__kicker mono">{stop.kicker}</p>
      {titleLines.map((line, lineIdx) => (
        <h1
          key={`${renderId}-${lineIdx}`}
          className={`cinematic-stripe__title${lineIdx === 1 ? " is-second" : ""}`}
          style={{ "--chars": line.length } as CSSProperties}
        >
          {line.split("").map((char, i) => {
            const isSpace = char === " ";
            return (
              <span
                key={`${i}-${char}`}
                className={`cinematic-stripe__char${isSpace ? " is-space" : ""}`}
                style={
                  reducedMotion
                    ? undefined
                    : { animationDelay: `${(lineIdx * 6 + i) * 30 + 80}ms` }
                }
              >
                {isSpace ? "\u00a0" : char}
              </span>
            );
          })}
        </h1>
      ))}
      <p className="cinematic-stripe__sub">
        <span className="cinematic-stripe__rule" aria-hidden="true" />
        {stop.subtitle}
        <span className="cinematic-stripe__rule" aria-hidden="true" />
      </p>
    </div>
  );
}

/* ------------------------------ travel wipe FX ------------------------------ */

export function TransitionWipe() {
  const travel = useCloneStore((s) => s.travel);
  const quality = useCloneStore((s) => s.quality);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!travel) return undefined;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 880);
    return () => window.clearTimeout(timer);
  }, [travel?.start, travel?.to]);

  return (
    <div className={`clone-wipe${travel || pulse ? " is-active" : ""}`} aria-hidden="true" data-quality={quality}>
      <span className="clone-wipe__band clone-wipe__band--a" />
      <span className="clone-wipe__band clone-wipe__band--b" />
      <span className="clone-wipe__band clone-wipe__band--c" />
    </div>
  );
}
