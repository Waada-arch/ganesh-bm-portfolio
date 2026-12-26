import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

/** Smooth scrolling that stays in sync with GSAP ScrollTrigger. Disabled for reduced motion. */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.5,
    anchors: false
  });
  const onScroll = () => ScrollTrigger.update();
  lenis.on("scroll", onScroll);
  const onTick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(onTick);
    lenis?.off("scroll", onScroll);
    lenis?.destroy();
    lenis = null;
  };
}

export function lockScroll(): void {
  lenis?.stop();
  document.documentElement.classList.add("is-locked");
}

export function unlockScroll(): void {
  lenis?.start();
  document.documentElement.classList.remove("is-locked");
}

/** Smoothly scroll to a section id (or "top"). Falls back to native scrolling. */
export function scrollToTarget(id: string): void {
  const isTop = id === "top" || id === "home";
  const target = isTop ? null : document.getElementById(id);
  if (!isTop && !target) return;
  const offset = isTop ? 0 : -64;
  if (lenis) {
    lenis.scrollTo(isTop ? 0 : (target as HTMLElement), { offset, duration: 1.3 });
  } else if (isTop) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  } else {
    const top = (target as HTMLElement).getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  if (window.history.replaceState) {
    window.history.replaceState(null, "", isTop ? window.location.pathname : `#${id}`);
  }
}

/** Scroll-triggered reveals and image parallax for elements marked with data attributes. */
export function initRevealAnimations(): () => void {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 44, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        }
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
      const children = Array.from(group.children) as HTMLElement[];
      if (!children.length) return;
      gsap.fromTo(
        children,
        { y: 36, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 86%", once: true }
        }
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
      const wrap = el.closest("[data-parallax-wrap]") || el.parentElement;
      if (!wrap) return;
      gsap.fromTo(
        el,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true }
        }
      );
    });
  });

  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts?.ready) document.fonts.ready.then(refresh).catch(() => {});
  const timer = window.setTimeout(refresh, 600);

  return () => {
    window.clearTimeout(timer);
    ctx.revert();
  };
}
