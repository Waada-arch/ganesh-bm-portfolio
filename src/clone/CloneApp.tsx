import { Component, useEffect, useMemo, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { audioEngine } from "./audio/AudioEngine";
import { useGitHubProjects } from "../hooks/useGitHub";
import { useCloneStore } from "./store";
import type { Quality } from "./store";
import { useJourney } from "./scroll/useJourney";
import { Locator, NavRail, RouteDots, ScrollPill, Stripe, TransitionWipe } from "./hud/Chrome";
import Panels from "./hud/Panels";
import { CreditsPanel, MenuOverlay, ProjectDialog } from "./hud/Overlays";
import Preloader from "./ui/Preloader";
import StaticFallback from "./ui/StaticFallback";
import World from "./three/World";

type FallbackReason = "no-webgl" | "context-lost" | "error";

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(context);
  } catch {
    return false;
  }
}

function detectQuality(reducedMotion: boolean): Quality {
  try {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("quality");
    if (forced === "high" || forced === "medium" || forced === "low") return forced;
  } catch {
    /* ignore */
  }
  if (reducedMotion) return "low";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const narrow = window.innerWidth < 900;
  if (window.innerWidth < 600 || memory <= 2 || cores <= 2) return "low";
  if (coarse || narrow || memory <= 4 || cores <= 4) return "medium";
  return "high";
}

class WorldErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("3D world failed, switching to static fallback", error, info);
    this.props.onError();
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function CloneApp() {
  const github = useGitHubProjects();
  const phase = useCloneStore((s) => s.phase);
  const [fallback, setFallback] = useState<FallbackReason | null>(null);
  const [checked, setChecked] = useState(false);

  useJourney();

  // Boot: detect capabilities, configure store before first paint of the world.
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const store = useCloneStore.getState();
    store.setReducedMotion(reduced);
    store.setQuality(detectQuality(reduced));

    if (!hasWebGL()) {
      setFallback("no-webgl");
      setChecked(true);
      return;
    }

    audioEngine.setEnabled(store.soundOn);

    if (reduced) {
      // Reduced-motion visitors skip the preloader and land straight on the first stop.
      store.startWorld();
    }
    setChecked(true);
  }, []);

  // Keep the audio engine in sync with the sound toggle.
  useEffect(() => {
    const unsubscribe = useCloneStore.subscribe((state, previous) => {
      if (state.soundOn !== previous.soundOn) {
        audioEngine.setEnabled(state.soundOn);
      }
    });
    return unsubscribe;
  }, []);

  // If the preloader was skipped, start audio on the first interaction.
  useEffect(() => {
    if (phase !== "world") return undefined;
    const startAudio = () => {
      const state = useCloneStore.getState();
      if (state.reducedMotion && !audioEngine.isStarted && state.soundOn) {
        void audioEngine.start().then(() => audioEngine.setEnabled(state.soundOn));
      }
    };
    window.addEventListener("pointerdown", startAudio, { once: true, passive: true });
    window.addEventListener("keydown", startAudio, { once: true });
    return () => {
      window.removeEventListener("pointerdown", startAudio);
      window.removeEventListener("keydown", startAudio);
    };
  }, [phase]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleContextLost = useMemo(
    () => () => {
      setFallback("context-lost");
    },
    []
  );

  if (fallback) {
    return <StaticFallback reason={fallback} />;
  }

  if (!checked) {
    // Pre-JS/SSR style blank shell painted in the preloader grey so there is no white flash.
    return <div className="clone-boot" aria-hidden="true" />;
  }

  return (
    <div className="clone-app" data-phase={phase}>
      <a className="clone-skip mono" href="/classic">
        Skip to classic text view
      </a>

      <WorldErrorBoundary onError={() => setFallback("error")}>
        <World onContextLost={handleContextLost} />
      </WorldErrorBoundary>

      {phase === "preloader" ? <Preloader /> : null}

      {phase === "world" ? (
        <>
          <div className="clone-vignette" aria-hidden="true" />
          <header className="clone-topbar">
            <Locator />
            <RouteDots />
            <NavRail />
          </header>
          <Stripe />
          <Panels github={github} />
          <ScrollPill />
          <TransitionWipe />
          <MenuOverlay />
          <CreditsPanel />
          <ProjectDialog />
        </>
      ) : null}
    </div>
  );
}
