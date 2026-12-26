import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { IDENTITY } from "../data/profile";
import { prefersReducedMotion } from "../lib/motion";
import { ArrowDown, Download, Sparkle } from "./Icons";

const HeroScene = lazy(() => import("./HeroScene"));

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

function HeroVisual() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setSupported(canUseWebGL());
    setReduced(prefersReducedMotion());
    const el = wrapRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver((entries) => setActive(entries[0]?.isIntersecting ?? true), { threshold: 0.04 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="orb">
      <div className="orb__glow" aria-hidden="true" />
      <div className="orb__badge" aria-hidden="true">
        <svg viewBox="0 0 400 400">
          <defs>
            <path id="orb-ring-path" d="M200,200 m-181,0 a181,181 0 1,1 362,0 a181,181 0 1,1 -362,0" />
          </defs>
          <text>
            <textPath href="#orb-ring-path" startOffset="0">
              CREATIVE AI/ML ENGINEER ✦ AI AGENT DEVELOPER ✦ LLM SYSTEMS ✦ PYTHON AUTOMATION ✦
            </textPath>
          </text>
        </svg>
      </div>
      <div className="orb__canvas">
        {supported === null ? (
          <div className="orb__fallback" aria-hidden="true" />
        ) : supported ? (
          <Suspense fallback={<div className="orb__fallback" aria-hidden="true" />}>
            <HeroScene active={active} reduced={reduced} />
          </Suspense>
        ) : (
          <div className="orb__fallback orb__fallback--final" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}

type Props = { ready: boolean; projectCount: number };

export default function Hero({ ready, projectCount }: Props) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(".hero__eyebrow", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.05)
        .fromTo(".hero__line > span", { yPercent: 114 }, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.08)
        .fromTo(".hero__visual-inner", { autoAlpha: 0, scale: 0.84, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4, ease: "expo.out" }, 0.22)
        .fromTo(".hero__num", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.55)
        .fromTo(".hero__kicker", { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85 }, 0.6)
        .fromTo(".hero__lead", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85 }, 0.68)
        .fromTo(".hero__cta > *", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.08 }, 0.78)
        .fromTo(".hero__cue", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.95)
        .fromTo(".hero__stats li", { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.07 }, 0.88);
    }, heroRef);
    return () => ctx.revert();
  }, [ready]);

  const stats = [
    { value: "8.69", label: "MCA CGPA · Visvesvaraya Technological University" },
    { value: "9.41", label: "BCA CGPA · Mangalore University" },
    { value: "03", label: "Industry roles across AI, ML & automation" },
    { value: String(projectCount).padStart(2, "0"), label: "Eligible public projects on GitHub" }
  ];

  return (
    <section ref={heroRef} id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__wash" aria-hidden="true">
        <span className="hero__wash-a" />
        <span className="hero__wash-b" />
        <span className="hero__grid-lines" />
      </div>

      <div className="container hero__inner">
        <div className="hero__eyebrow">
          <span className="pill pill--dark">
            <span className="pill__dot" aria-hidden="true" />
            Portfolio — 2026
          </span>
          <span className="pill">Creative AI/ML Engineer</span>
          <span className="pill">AI Agent Developer</span>
          <span className="hero__eyebrow-loc mono">Karnataka, India · IST</span>
        </div>

        <div className="hero__stage">
          <h1 id="hero-title" className="hero__title" aria-label="Ganesh BM — Creative AI/ML Engineer and AI Agent Developer">
            <span className="hero__line hero__line--one" aria-hidden="true">
              <span>GANESH</span>
            </span>
            <span className="hero__line hero__line--two" aria-hidden="true">
              <span className="hero__line-bm">BM</span>
              <em className="hero__role-serif">
                Creative <span>AI/ML</span> Engineer
              </em>
            </span>
          </h1>

          <div className="hero__visual" aria-hidden="true">
            <div className="hero__visual-inner">
              <HeroVisual />
            </div>
          </div>

          <span className="hero__num mono" aria-hidden="true">
            (00) — Introduction
          </span>
        </div>

        <div className="hero__lower">
          <div className="hero__lead-wrap">
            <p className="hero__kicker">
              <span className="mono">Creative AI/ML Engineer</span>
              <Sparkle size={14} className="hero__kicker-star" />
              <em className="serif">AI Agent Developer</em>
            </p>
            <p className="hero__lead">{IDENTITY.intro}</p>
            <div className="hero__cta">
              <a href="#work" className="btn btn--ink" data-cursor="Explore">
                View selected work
                <ArrowDown size={17} />
              </a>
              <a href={IDENTITY.resume} className="btn btn--ghost" target="_blank" rel="noopener noreferrer">
                <Download size={17} />
                Download résumé
              </a>
            </div>
          </div>

          <div className="hero__cue" aria-hidden="true">
            <span className="mono">Scroll to explore</span>
            <span className="hero__cue-line">
              <i />
            </span>
          </div>
        </div>

        <ul className="hero__stats" aria-label="Key facts">
          {stats.map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong>
              <span className="mono">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
