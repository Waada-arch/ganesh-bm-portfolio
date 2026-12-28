import { useEffect, useRef } from "react";
import { STOPS } from "../data";
import { useCloneStore } from "../store";
import { audioEngine } from "../audio/AudioEngine";

type WheelGuard = EventTarget | null;

function isInteractive(target: WheelGuard) {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "input, textarea, select, button, a, [contenteditable='true'], dialog[open], .clone-menu, .clone-credits, .clone-modal, [data-scroll-guard]"
    )
  );
}

function panelCanScroll(target: WheelGuard, deltaY: number) {
  if (!(target instanceof Element)) return false;
  const scroller = target.closest<HTMLElement>(".clone-panel__scroll, [data-panel-scroll]");
  if (!scroller) return false;
  const canDown = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2;
  const canUp = scroller.scrollTop > 2;
  if (deltaY > 0 && canDown) return true;
  if (deltaY < 0 && canUp) return true;
  return false;
}

/**
 * Virtual wheel / touch / keyboard travel for the 3D journey.
 * Nothing scrolls the document; gestures feed the Zustand travel state directly.
 */
export function useJourney() {
  const lastStep = useRef(0);
  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastTouchStep = useRef(0);

  // Drive the store travel animation with requestAnimationFrame.
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      useCloneStore.getState().tickTravel(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const step = (direction: number, absolute?: number) => {
      const state = useCloneStore.getState();
      if (state.phase !== "world" || state.menuOpen || state.creditsOpen || state.activeProject) return;
      const now = performance.now();
      if (now - lastStep.current < 620) return;
      const from = state.targetStop;
      const to = absolute !== undefined ? absolute : Math.max(0, Math.min(STOPS.length - 1, from + direction));
      if (to === from || to < 0 || to > STOPS.length - 1) return;
      lastStep.current = now;
      state.goToStop(to);
      audioEngine.sfx(to === 3 && from === 2 ? "transition" : "whoosh");
      if (to === 5 || to === 4 || to === 2) {
        window.setTimeout(() => audioEngine.sfx("breakpoint"), 540);
      }
    };

    const onWheel = (event: WheelEvent) => {
      const state = useCloneStore.getState();
      if (state.phase !== "world" || state.menuOpen || state.creditsOpen || state.activeProject) return;
      if (panelCanScroll(event.target, event.deltaY)) return;
      const target = event.target instanceof Element ? event.target : null;
      if (isInteractive(target) && !target?.closest(".clone-panel__scroll")) {
        // Buttons and links stay clickable; wheels over cards still travel, except inside menus.
        if (target?.closest("dialog, .clone-menu, .clone-credits, .clone-modal")) return;
      }
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(delta) < 8) return;
      event.preventDefault();
      step(delta > 0 ? 1 : -1);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const state = useCloneStore.getState();
      if (state.phase !== "world" || state.menuOpen || state.creditsOpen || state.activeProject) return;
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isInteractive(event.target)) return;
      const key = event.key;
      if (["ArrowDown", "PageDown", " "].includes(key)) {
        if (event.repeat) return;
        event.preventDefault();
        step(1);
      } else if (["ArrowUp", "PageUp"].includes(key)) {
        if (event.repeat) return;
        event.preventDefault();
        step(-1);
      } else if (key === "Home") {
        event.preventDefault();
        step(0, 0);
      } else if (key === "End") {
        event.preventDefault();
        step(0, STOPS.length - 1);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY, t: performance.now() };
    };

    const onTouchEnd = (event: TouchEvent) => {
      const start = touchStart.current;
      touchStart.current = null;
      if (!start) return;
      const state = useCloneStore.getState();
      if (state.phase !== "world" || state.menuOpen || state.creditsOpen || state.activeProject) return;
      if (isInteractive(event.target)) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dy = touch.clientY - start.y;
      const dx = touch.clientX - start.x;
      if (Math.abs(dy) < 46 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
      const now = performance.now();
      if (now - lastTouchStep.current < 650) return;
      lastTouchStep.current = now;
      step(dy < 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);
}
