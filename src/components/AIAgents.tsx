import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AGENT_CAPABILITIES, AGENT_STEPS } from "../data/profile";
import { prefersReducedMotion } from "../lib/motion";
import { ArrowRight } from "./Icons";
import SectionHead from "./SectionHead";

/**
 * AI Agent Development — an interactive, auto-advancing diagram of the agent loop.
 * Nodes are real buttons (keyboard + screen-reader accessible); auto-play pauses on
 * hover/focus, when off-screen, or when the visitor prefers reduced motion.
 */
export default function AIAgents() {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const step = AGENT_STEPS[active];
  const autoplay = inView && !paused && !reduced;

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => setInView(entries[0]?.isIntersecting ?? false), {
      threshold: 0.25
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return undefined;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % AGENT_STEPS.length);
    }, 4600);
    return () => window.clearTimeout(timer);
  }, [active, autoplay]);

  const go = useCallback((next: number) => {
    setActive((next + AGENT_STEPS.length) % AGENT_STEPS.length);
  }, []);

  const segments = useMemo(
    () =>
      AGENT_STEPS.map((from, i) => {
        const to = AGENT_STEPS[(i + 1) % AGENT_STEPS.length];
        const mx = (from.x + to.x) / 2;
        const my = (from.y + to.y) / 2;
        const dx = mx - 50;
        const dy = my - 50;
        const len = Math.hypot(dx, dy) || 1;
        // Bow each connector gently outward, away from the centre.
        const bow = 7.5;
        const cx = mx + (dx / len) * bow;
        const cy = my + (dy / len) * bow;
        return {
          d: `M${from.x} ${from.y} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${to.x} ${to.y}`,
          active: i === active
        };
      }),
    [active]
  );

  return (
    <section id="ai-agents" className="section section--night agents" aria-labelledby="agents-title">
      <div className="container">
        <SectionHead
          id="agents-title"
          index="04"
          label="AI Agent Development"
          title={
            <>
              Agents that don&apos;t just answer — they <em className="serif">get work done.</em>
            </>
          }
          lede="I build LLM-powered agents and automation loops that plan, retrieve context, act through real tools and check their own work before anything ships."
        />

        <div className="agents__grid">
          <div
            className="loop"
            ref={stageRef}
            data-reveal
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            <div className="loop__caption mono">
              <span>Fig. 04 — The agent loop</span>
              <span className="loop__caption-state">
                <span className={`loop__autoplay-dot${autoplay ? " is-running" : ""}`} aria-hidden="true" />
                {reduced ? "Manual mode · reduced motion" : autoplay ? "Auto-advancing" : "Paused"}
              </span>
            </div>

            <div className="loop__stage">
              <div className="loop__halo" aria-hidden="true" />
              <svg className="loop__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <defs>
                  <radialGradient id="loop-halo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ff5a2c" stopOpacity="0.26" />
                    <stop offset="55%" stopColor="#5b4bff" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#5b4bff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="37" fill="none" stroke="rgba(242,237,228,0.07)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(242,237,228,0.05)" strokeWidth="1" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
                {segments.map((seg, i) => (
                  <path
                    key={i}
                    d={seg.d}
                    className={`loop__seg${seg.active ? " is-active" : ""}`}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>

              <div className="loop__core" aria-live="polite">
                <span className="mono loop__core-kicker">Step {String(active + 1).padStart(2, "0")} / 05</span>
                <strong>{step.label}</strong>
                <span className="mono loop__core-sub">Agent loop</span>
              </div>

              {AGENT_STEPS.map((item, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`loop-node${isActive ? " is-active" : ""}`}
                    style={{ left: `${item.x}%`, top: `${item.y}%`, ["--i" as string]: i }}
                    aria-pressed={isActive}
                    aria-label={`Step ${i + 1}: ${item.label} — ${item.title}`}
                    onClick={() => go(i)}
                  >
                    <span className="loop-node__idx mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="loop-node__label">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="loop-detail" data-reveal>
            <div className="loop-detail__card" key={step.id}>
              <div className="loop-detail__top mono">
                <span>Phase {String(active + 1).padStart(2, "0")} / 05</span>
                <span className="loop-detail__tag">{step.label}</span>
              </div>
              <h3 className="loop-detail__title">{step.title}</h3>
              <p className="loop-detail__text">{step.description}</p>

              <ul className="chip-list chip-list--night" aria-label={`${step.label} tools and practices`}>
                {step.tools.map((tool) => (
                  <li key={tool} className="chip chip--night mono">
                    {tool}
                  </li>
                ))}
              </ul>

              <div className="loop-detail__foot">
                <div className="loop-detail__dots" role="group" aria-label="Jump to an agent loop phase">
                  {AGENT_STEPS.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={i === active ? "step" : undefined}
                      aria-label={`Go to ${item.label}`}
                      className={`loop-detail__dot${i === active ? " is-active" : ""}`}
                      onClick={() => go(i)}
                    >
                      <span />
                    </button>
                  ))}
                </div>
                <div className="loop-detail__nav">
                  <button type="button" className="loop-detail__btn" onClick={() => go(active - 1)} aria-label="Previous phase">
                    <ArrowRight size={18} style={{ transform: "rotate(180deg)" }} />
                  </button>
                  <button type="button" className="loop-detail__btn loop-detail__btn--solid" onClick={() => go(active + 1)} aria-label="Next phase">
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            <p className="loop-detail__aside">
              <span className="mono">In practice</span>
              Each loop is grounded in tools I use daily — LangChain, CrewAI and AutoGen for orchestration, RAG and OCR/IDP for
              context, and Pytest or Playwright for checks that keep quality high.
            </p>
          </div>
        </div>

        <div className="agent-caps" data-reveal-group>
          {AGENT_CAPABILITIES.map((cap, i) => (
            <article key={cap.title} className="agent-cap">
              <span className="agent-cap__idx mono">({String(i + 1).padStart(2, "0")})</span>
              <h3 className="agent-cap__title">{cap.title}</h3>
              <p className="agent-cap__text">{cap.description}</p>
              <ul className="chip-list chip-list--night" aria-label={`${cap.title} tools`}>
                {cap.tags.map((tag) => (
                  <li key={tag} className="chip chip--night mono">
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
