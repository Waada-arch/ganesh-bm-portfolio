import { useEffect, useRef } from "react";
import { IDENTITY, NAV_ITEMS } from "../data/profile";
import { lockScroll, unlockScroll } from "../lib/motion";
import { BrandMark } from "./Header";
import { ArrowUpRight, Close, Download, Github, Linkedin, Mail, Phone } from "./Icons";

type Props = {
  open: boolean;
  onClose: (refocus?: boolean) => void;
};

export default function MenuOverlay({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      lockScroll();
      const timer = window.setTimeout(() => closeRef.current?.focus(), 420);
      return () => window.clearTimeout(timer);
    }
    unlockScroll();
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      ref={panelRef}
      className={`menu${open ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!open}
      inert={!open}
    >
      <div className="menu__bg" aria-hidden="true">
        <span className="menu__glow menu__glow--a" />
        <span className="menu__glow menu__glow--b" />
        <span className="menu__ghost">GBM</span>
      </div>

      <div className="menu__top">
        <div className="menu__brand">
          <BrandMark size={38} />
          <div>
            <p className="menu__brand-name">Ganesh BM</p>
            <p className="mono menu__brand-sub">Portfolio index — 2026</p>
          </div>
        </div>
        <button ref={closeRef} type="button" className="menu__close" onClick={() => onClose(true)} aria-label="Close navigation menu">
          <span>Close</span>
          <span className="menu__close-icon" aria-hidden="true">
            <Close size={20} />
          </span>
        </button>
      </div>

      <div className="menu__body">
        <nav className="menu__nav" aria-label="All sections">
          <ol className="menu__list">
            {NAV_ITEMS.map((item, i) => (
              <li key={item.id} className="menu__item" style={{ ["--i" as string]: i }}>
                <a href={`#${item.id}`} className="menu__link">
                  <span className="menu__idx mono">{item.index}</span>
                  <span className="menu__label">{item.label}</span>
                  <span className="menu__arrow" aria-hidden="true">
                    <ArrowUpRight size={22} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <aside className="menu__aside">
          <p className="mono menu__aside-label">Get in touch</p>
          <a className="menu__email" href={`mailto:${IDENTITY.email}`}>
            {IDENTITY.email}
          </a>
          <ul className="menu__contact">
            <li>
              <Phone size={16} />
              <a href={IDENTITY.phoneHref}>{IDENTITY.phone}</a>
            </li>
            <li>
              <Linkedin size={16} />
              <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <ArrowUpRight size={13} />
              </a>
            </li>
            <li>
              <Github size={16} />
              <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
                GitHub <ArrowUpRight size={13} />
              </a>
            </li>
            <li>
              <Mail size={16} />
              <span>{IDENTITY.location} · {IDENTITY.timezone}</span>
            </li>
          </ul>
          <a className="btn btn--paper menu__resume" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
            <Download size={17} />
            Download résumé
          </a>
          <p className="menu__note">
            I build intelligent systems that turn messy data into dependable decisions — applied machine learning,
            LLM-powered agents and automation that ships.
          </p>
        </aside>
      </div>

      <div className="menu__bottom">
        <span className="mono">Creative AI/ML Engineer</span>
        <span className="mono">AI Agent Developer</span>
        <span className="mono">© 2026</span>
      </div>
    </div>
  );
}
