import { useEffect, useRef } from "react";
import { HEADER_LINKS, IDENTITY } from "../data/profile";
import { ArrowUpRight } from "./Icons";

type Props = {
  ready: boolean;
  menuOpen: boolean;
  onOpenMenu: () => void;
};

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" className="brand-mark">
      <rect width="64" height="64" rx="17" fill="#121110" />
      <circle cx="46.5" cy="18.5" r="8.5" fill="#ff5a2c" />
      <path
        d="M36.5 20.5a15 15 0 1 0 10.5 24V33.5H33.5"
        fill="none"
        stroke="#f4eee3"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46.5" cy="33.5" r="4.2" fill="#f4eee3" />
    </svg>
  );
}

export default function Header({ ready, menuOpen, onOpenMenu }: Props) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      headerRef.current?.classList.toggle("is-stuck", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={headerRef} className={`site-header${ready ? " is-ready" : ""}${menuOpen ? " is-hidden" : ""}`}>
      <a href="#top" className="site-header__brand" aria-label="Ganesh BM — back to top">
        <BrandMark />
        <span className="brand-text">
          <span className="brand-text__name">Ganesh BM</span>
          <span className="brand-text__sub mono">AI/ML · Agents</span>
        </span>
      </a>

      <nav className="site-header__nav" aria-label="Primary">
        {HEADER_LINKS.map((link) => (
          <a key={link.id} href={`#${link.id}`} className="nav-link">
            {link.label}
          </a>
        ))}
      </nav>

      <div className="site-header__right">
        <a href={`mailto:${IDENTITY.email}`} className="header-cta" data-cursor="Say hi">
          <span className="header-cta__dot" aria-hidden="true" />
          Let&apos;s talk
          <ArrowUpRight size={15} />
        </a>
        <button
          id="menu-toggle"
          type="button"
          className="menu-toggle"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label="Open navigation menu"
          onClick={onOpenMenu}
        >
          <span className="menu-toggle__icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </header>
  );
}
