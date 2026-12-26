import { useCallback, useEffect, useState } from "react";
import About from "./components/About";
import AIAgents from "./components/AIAgents";
import AIML from "./components/AIML";
import Contact from "./components/Contact";
import Cursor from "./components/Cursor";
import Education from "./components/Education";
import Experience from "./components/Experience";
import FeaturedProjects from "./components/FeaturedProjects";
import GitHubProjects from "./components/GitHubProjects";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import MenuOverlay from "./components/MenuOverlay";
import Preloader from "./components/Preloader";
import Skills from "./components/Skills";
import { MARQUEE_ITEMS } from "./data/profile";
import { useGitHubProjects } from "./hooks/useGitHub";
import { initRevealAnimations, initSmoothScroll, prefersReducedMotion, scrollToTarget } from "./lib/motion";

const INTRO_KEY = "gbm-intro-seen";

function introAlreadySeen(): boolean {
  if (typeof window === "undefined") return true;
  if (prefersReducedMotion()) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const [introDone, setIntroDone] = useState(introAlreadySeen);
  const [menuOpen, setMenuOpen] = useState(false);
  const { data, status, refreshing, error, refresh } = useGitHubProjects();

  const onIntroDone = useCallback(() => setIntroDone(true), []);

  // Lock the page while the intro curtain is on screen.
  useEffect(() => {
    if (introDone) {
      document.body.classList.remove("is-loading");
      return undefined;
    }
    document.body.classList.add("is-loading");
    return () => document.body.classList.remove("is-loading");
  }, [introDone]);

  // Smooth scrolling (Lenis) + GSAP ScrollTrigger, skipped for reduced motion.
  useEffect(() => initSmoothScroll(), []);

  // Reveal + parallax animations start once the intro curtain lifts.
  useEffect(() => {
    if (!introDone) return undefined;
    let cleanup: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      cleanup = initRevealAnimations();
    }, 40);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [introDone]);

  // Handle in-page anchor clicks through Lenis so navigation glides consistently.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href") || "";
      if (hash.length < 2) return;
      const id = decodeURIComponent(hash.slice(1));
      if (id !== "top" && !document.getElementById(id)) return;
      event.preventDefault();
      if (menuOpen) {
        setMenuOpen(false);
        window.setTimeout(() => scrollToTarget(id), 140);
      } else {
        scrollToTarget(id);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [menuOpen]);

  // Deep links: /#work should land on the right section after the intro finishes.
  useEffect(() => {
    if (!introDone) return undefined;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash || hash === "top") return undefined;
    const timer = window.setTimeout(() => scrollToTarget(decodeURIComponent(hash)), 220);
    return () => window.clearTimeout(timer);
  }, [introDone]);

  // Escape closes the menu overlay; return focus to the toggle button.
  const closeMenu = useCallback((refocus = false) => {
    setMenuOpen(false);
    if (refocus) window.setTimeout(() => document.getElementById("menu-toggle")?.focus(), 60);
  }, []);

  const featured = data.projects.filter((project) => project.featured);
  const library = data.projects.filter((project) => !project.featured);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      {!introDone ? <Preloader onDone={onIntroDone} /> : null}

      <Cursor />
      <Header ready={introDone} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <MenuOverlay open={menuOpen} onClose={closeMenu} />

      <main id="main">
        <Hero ready={introDone} projectCount={data.count} />

        <Marquee items={MARQUEE_ITEMS} variant="ink" />

        <About />
        <Skills />
        <AIML />
        <AIAgents />
        <Experience />
        <FeaturedProjects projects={featured} />
        <GitHubProjects
          projects={library}
          status={status}
          refreshing={refreshing}
          error={error}
          syncedAt={data.syncedAt}
          refresh={refresh}
        />
        <Education />
      </main>

      <Contact />
    </>
  );
}
