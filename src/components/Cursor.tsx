import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../lib/motion";

/**
 * Minimal custom cursor: a precise dot with a lagging ring.
 * Grows into a labelled disc over [data-cursor] elements ("View", "Open").
 * Only active on fine pointers, never for reduced-motion users.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<{ active: boolean; label: string }>({ active: false, label: "" });
  const modeRef = useRef(mode);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power2.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power2.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

    let shown = false;
    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor], a, button") : null;
      let next = { active: false, label: "" };
      if (target) {
        let attr = target.getAttribute("data-cursor");
        if (!attr) {
          const holder = target.closest<HTMLElement>("[data-cursor]");
          attr = holder?.getAttribute("data-cursor") ?? "";
        }
        next = { active: true, label: attr || "" };
      }
      if (next.active !== modeRef.current.active || next.label !== modeRef.current.label) {
        modeRef.current = next;
        setMode(next);
      }
    };
    const onLeave = () => {
      shown = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className={`cursor${visible ? " is-visible" : ""}${mode.active ? " is-active" : ""}${mode.label ? " has-label" : ""}`}
      aria-hidden="true"
    >
      <span ref={dotRef} className="cursor__dot" />
      <span ref={ringRef} className="cursor__ring">
        <span className="cursor__label">{mode.label}</span>
      </span>
    </div>
  );
}
