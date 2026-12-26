import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../lib/motion";

type Props = { onDone: () => void };

/**
 * Ceremonial intro: a counting ghost monogram on warm paper that lifts away
 * to reveal the hero. Skipped for reduced-motion users and on repeat visits
 * within the same session.
 */
export default function Preloader({ onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setHidden(true);
      onDone();
      return;
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem("gbm-intro-seen") === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      setHidden(true);
      onDone();
      return;
    }

    const counter = { value: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      tl.to(
        counter,
        {
          value: 100,
          duration: 1.7,
          ease: "power2.inOut",
          onUpdate: () => {
            if (numRef.current) numRef.current.textContent = String(Math.round(counter.value)).padStart(3, "0");
          }
        },
        0.2
      );
      tl.to(".preloader__bar-fill", { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.2);
      tl.to(".preloader__orbit", { rotate: 170, duration: 2.0, ease: "power2.inOut" }, 0.2);
      tl.to(".preloader__ghost", { xPercent: -5, duration: 2.4, ease: "power2.out" }, 0.1);
      tl.to(".preloader__inner", { yPercent: -10, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "+=0.05");
      tl.to(
        rootRef.current,
        {
          yPercent: -100,
          duration: 0.95,
          ease: "expo.inOut",
          onComplete: () => {
            try {
              sessionStorage.setItem("gbm-intro-seen", "1");
            } catch {
              /* private mode — ignore */
            }
            setHidden(true);
            onDone();
          }
        },
        "-=0.1"
      );
    }, rootRef);

    return () => ctx.revert();
  }, [onDone]);

  if (hidden) return null;

  return (
    <div ref={rootRef} className="preloader" role="status" aria-live="polite" aria-label="Loading the portfolio of Ganesh BM">
      <div className="preloader__top">
        <span className="mono">Ganesh BM ©2026</span>
        <span className="mono preloader__top-mid">Creative AI/ML Engineer</span>
        <span className="mono">AI Agent Developer</span>
      </div>

      <div className="preloader__inner">
        <div className="preloader__ghost" aria-hidden="true">
          GBM
        </div>
        <div className="preloader__orbit" aria-hidden="true">
          <svg viewBox="0 0 320 320" aria-hidden="true">
            <defs>
              <radialGradient id="pre-orb" cx="36%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#ffe2c4" />
                <stop offset="34%" stopColor="#ff8a52" />
                <stop offset="68%" stopColor="#ff5a2c" />
                <stop offset="100%" stopColor="#4b2a8f" />
              </radialGradient>
            </defs>
            <circle cx="160" cy="160" r="146" fill="none" stroke="#121110" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="2 9" />
            <circle cx="160" cy="160" r="124" fill="none" stroke="#121110" strokeOpacity="0.12" strokeWidth="1" />
            <ellipse cx="160" cy="160" rx="150" ry="52" fill="none" stroke="#121110" strokeOpacity="0.55" strokeWidth="1.4" transform="rotate(-24 160 160)" />
            <ellipse cx="160" cy="160" rx="138" ry="46" fill="none" stroke="#ff5a2c" strokeOpacity="0.9" strokeWidth="1.6" transform="rotate(38 160 160)" />
            <circle cx="160" cy="160" r="74" fill="url(#pre-orb)" />
            <circle cx="160" cy="160" r="74" fill="none" stroke="#121110" strokeOpacity="0.25" strokeWidth="1.2" />
            <circle cx="292" cy="101" r="7" fill="#121110" />
            <circle cx="53" cy="238" r="6" fill="#ff5a2c" />
            <circle cx="242" cy="245" r="4" fill="#5b4bff" />
          </svg>
        </div>
        <p className="preloader__caption mono">Preparing the experience</p>
      </div>

      <div className="preloader__bottom">
        <div className="preloader__count" aria-hidden="true">
          <span ref={numRef}>000</span>
          <span className="preloader__count-total">/100</span>
        </div>
        <div className="preloader__meta">
          <div className="preloader__bar" aria-hidden="true">
            <span className="preloader__bar-fill" />
          </div>
          <p className="mono">Applied ML · LLM Agents · Automation</p>
        </div>
      </div>
    </div>
  );
}
