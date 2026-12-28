import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { IDENTITY } from "../../data/profile";
import { MENU_LINKS } from "../data";
import { goToSection, useCloneStore } from "../store";
import { audioEngine } from "../audio/AudioEngine";
import { ArrowUpRight, Close, Download, ExternalLink, Github, Linkedin, Mail } from "../../components/Icons";

/* ------------------------------- menu overlay ------------------------------ */

export function MenuOverlay() {
  const menuOpen = useCloneStore((s) => s.menuOpen);
  const setMenuOpen = useCloneStore((s) => s.setMenuOpen);
  const setCreditsOpen = useCloneStore((s) => s.setCreditsOpen);
  const activeStop = useCloneStore((s) => s.activeStop);
  const soundOn = useCloneStore((s) => s.soundOn);
  const setSoundOn = useCloneStore((s) => s.setSoundOn);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const root = panelRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous && typeof previous.focus === "function") previous.focus({ preventScroll: true });
    };
  }, [menuOpen, setMenuOpen]);

  if (!menuOpen) return null;

  const choose = (id: string) => {
    audioEngine.sfx("click");
    setMenuOpen(false);
    window.setTimeout(() => goToSection(id), 40);
  };

  return (
    <div
      className="clone-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Journey menu"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setMenuOpen(false);
      }}
    >
      <div className="clone-menu__panel" ref={panelRef}>
        <header className="clone-menu__head">
          <button
            type="button"
            className="clone-menu__brand"
            onClick={() => {
              audioEngine.sfx("click");
              setMenuOpen(false);
              window.setTimeout(() => goToSection("top"), 40);
            }}
          >
            <span className="clone-menu__monogram">GB</span>
            <span>
              <strong>Ganesh BM</strong>
              <small className="mono">Bengaluru → Mysuru</small>
            </span>
          </button>
          <button
            ref={closeRef}
            type="button"
            className="clone-menu__close"
            aria-label="Close menu"
            onClick={() => {
              audioEngine.sfx("click");
              setMenuOpen(false);
            }}
          >
            <Close size={22} />
            <span className="mono">close</span>
          </button>
        </header>

        <div className="clone-menu__body">
          <aside className="clone-menu__intro">
            <p className="mono">The route</p>
            <h2>
              Six stops,
              <br />
              one <em>golden hour.</em>
            </h2>
            <p className="clone-menu__blurb">
              From a Bengaluru riverside promenade to a Mysuru rooftop at dusk — scroll, swipe or pick a stop to travel
              through Ganesh&rsquo;s work and track record.
            </p>
            <div className="clone-menu__contact">
              <a href={`mailto:${IDENTITY.email}`}>
                <Mail size={15} /> {IDENTITY.email}
              </a>
              <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
                <Github size={15} /> github.com/Waada-arch
              </a>
              <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
                <Linkedin size={15} /> linkedin.com/in/ganeshgbm
              </a>
              <a href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
                <Download size={15} /> Résumé (PDF)
              </a>
            </div>
            <div className="clone-menu__toggles">
              <button
                type="button"
                className={`clone-pill${soundOn ? " is-on" : ""}`}
                aria-pressed={soundOn}
                onClick={async () => {
                  const next = !soundOn;
                  if (next) await audioEngine.start();
                  setSoundOn(next);
                  audioEngine.sfx("click");
                }}
              >
                Sound {soundOn ? "on" : "off"}
              </button>
              <button
                type="button"
                className="clone-pill"
                onClick={() => {
                  audioEngine.sfx("click");
                  setCreditsOpen(true);
                }}
              >
                Credits &amp; licences
              </button>
            </div>
          </aside>

          <nav className="clone-menu__links" aria-label="Portfolio sections">
            {MENU_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                className="clone-menu__link"
                onClick={() => choose(link.id)}
              >
                <span className="clone-menu__index mono">{link.index}</span>
                <span className="clone-menu__label">{link.label}</span>
                <ArrowUpRight size={20} />
              </button>
            ))}
          </nav>
        </div>

        <footer className="clone-menu__foot mono">
          <span>
            Current stop · {String(activeStop + 1).padStart(2, "0")} / 06
          </span>
          <span className="clone-menu__foot-links">
            <a href="/classic">
              Classic text view <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={() => {
                audioEngine.sfx("click");
                setCreditsOpen(true);
              }}
            >
              Credits
            </button>
          </span>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------- credits panel ----------------------------- */

const CREDIT_GROUPS = [
  {
    title: "Original build",
    items: [
      "Concept, world, script and interface designed and written for Ganesh BM.",
      "All 3D scenes are procedural originals — Bengaluru skyline, Cubbon-style garden, tech corridor, Mysuru gateway, clock tower, Mysore Palace forecourt and dusk rooftop.",
      "The golden scooter model was modelled from primitives in Blender 4.5 via Blender MCP and exported as /clone/models/scooter.glb.",
      "The avatar, route emblems, preloader skyline, icons and decorative SVG art are original.",
      "No third-party portfolio assets, logos, photos, models, textures, copy or analytics are used anywhere."
    ]
  },
  {
    title: "Open-source software",
    items: [
      "React 19 · MIT licence",
      "Vite · MIT licence",
      "three.js, @react-three/fiber, @react-three/drei · MIT licence",
      "Zustand · MIT licence",
      "Netlify Functions · deployed on Netlify"
    ]
  },
  {
    title: "Typefaces (self-hosted via Fontsource)",
    items: [
      "Syne — Bonjour Monde & Lucas Le Bihan · SIL Open Font License 1.1",
      "Space Grotesk — Florian Karsten · SIL Open Font License 1.1",
      "Instrument Serif — Instrument · SIL Open Font License 1.1",
      "JetBrains Mono — JetBrains · SIL Open Font License 1.1",
      "Zen Dots — Zen Studio · SIL Open Font License 1.1"
    ]
  },
  {
    title: "Sound",
    items: [
      "Music — “Better Day” by penguinmusic (No Copyright Music), royalty-free soundtrack bundled locally at /clone/audio/better-day.mp3 and looped while sound is on.",
      "UI cues — click, hover, whoosh, transition, breakpoint, skills and copy sounds are synthesised live in the browser with the Web Audio API.",
      "Sound stays off until you press START (or unmute it yourself), and can be muted at any time from the right-hand rail."
    ]
  },
  {
    title: "Content & data",
    items: [
      "Résumé content — experience, education, certifications, achievements and skills — comes only from Ganesh BM's résumé.",
      "Projects are fetched live on load from GitHub (@Waada-arch) through a server-side Netlify Function. No tokens reach the browser.",
      "Project preview images are original captures of Ganesh's own deployed demos and repositories."
    ]
  }
];

export function CreditsPanel() {
  const creditsOpen = useCloneStore((s) => s.creditsOpen);
  const setCreditsOpen = useCloneStore((s) => s.setCreditsOpen);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!creditsOpen) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setCreditsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous && typeof previous.focus === "function") previous.focus({ preventScroll: true });
    };
  }, [creditsOpen, setCreditsOpen]);

  if (!creditsOpen) return null;

  return (
    <div
      className="clone-credits"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clone-credits-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setCreditsOpen(false);
      }}
    >
      <div className="clone-credits__panel" ref={panelRef}>
        <header className="clone-credits__head">
          <div>
            <p className="mono">Colophon</p>
            <h2 id="clone-credits-title">
              Credits &amp; <em>licences</em>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="clone-credits__close"
            aria-label="Close credits"
            onClick={() => {
              audioEngine.sfx("click");
              setCreditsOpen(false);
            }}
          >
            <Close size={22} />
          </button>
        </header>
        <div className="clone-credits__scroll" data-panel-scroll>
          <p className="clone-credits__intro">
            This corner of the internet is an original piece of work, built with open tools and a lot of golden-hour
            affection for Karnataka.
          </p>
          {CREDIT_GROUPS.map((group) => (
            <section key={group.title} className="clone-credits__group">
              <h3 className="mono">{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className="clone-credits__foot mono">
            Prefer a quieter page?{" "}
            <a href="/classic">
              Open the classic text view <ExternalLink size={12} />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- project dialog ---------------------------- */

export function ProjectDialog() {
  const project = useCloneStore((s) => s.activeProject);
  const openProject = useCloneStore((s) => s.openProject);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (project) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute("open", "");
        }
      }
      return () => {
        if (dialog.open) dialog.close();
      };
    }
    return undefined;
  }, [project]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else openProject(null);
  }, [openProject]);

  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="clone-dialog"
      aria-labelledby="clone-dialog-title"
      onClose={() => openProject(null)}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={onBackdrop}
    >
      <button type="button" className="clone-dialog__close" onClick={close} aria-label="Close case study">
        <Close size={22} />
      </button>
      {project ? (
        <div className="clone-dialog__scroll" data-panel-scroll>
          <div className="clone-dialog__hero" style={{ "--accent": project.accent } as CSSProperties}>
            <img
              src={project.cover}
              alt={`${project.title} — ${project.subtitle || project.category}`}
              style={{ objectPosition: project.coverPosition || "center center" }}
              width={1440}
              height={900}
            />
            <span className="clone-dialog__hero-shade" aria-hidden="true" />
            <span className="clone-dialog__tag mono">
              <i aria-hidden="true" /> Case study · {project.category}
            </span>
          </div>
          <div className="clone-dialog__body">
            <p className="clone-dialog__meta mono">
              <span>{project.year}</span>
              <span aria-hidden="true">/</span>
              <span>{project.tech.slice(0, 3).join(" · ")}</span>
            </p>
            <h2 id="clone-dialog-title" className="clone-dialog__title">
              {project.title}
            </h2>
            {project.subtitle ? <p className="clone-dialog__sub serif">{project.subtitle}</p> : null}
            <p className="clone-dialog__desc">{project.description}</p>

            {project.highlights.length > 0 ? (
              <section className="clone-dialog__section">
                <h3 className="mono">What&rsquo;s inside</h3>
                <ol className="clone-dialog__points">
                  {project.highlights.map((highlight, i) => (
                    <li key={highlight}>
                      <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                      <p>{highlight}</p>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {project.gallery.length > 0 ? (
              <section className="clone-dialog__section">
                <h3 className="mono">Inside the build</h3>
                <div className="clone-dialog__gallery">
                  {project.gallery.map((image) => (
                    <figure key={image.src}>
                      <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                      <figcaption className="mono">{image.alt}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="clone-dialog__section">
              <h3 className="mono">Built with</h3>
              <ul className="chip-list clone-chips">
                {project.tech.map((tech) => (
                  <li key={tech} className="chip chip--sm mono">
                    {tech}
                  </li>
                ))}
                {project.language && !project.tech.some((t) => t.toLowerCase() === project.language?.toLowerCase()) ? (
                  <li className="chip chip--sm mono">{project.language}</li>
                ) : null}
              </ul>
            </section>

            <div className="clone-dialog__actions">
              {project.demoUrl ? (
                <a className="clone-btn clone-btn--primary" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  {project.demoLabel || "Live demo"} <ExternalLink size={16} />
                </a>
              ) : null}
              <a className="clone-btn" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                <Github size={16} /> View source <ArrowUpRight size={14} />
              </a>
              <button type="button" className="clone-dialog__dismiss mono" onClick={close}>
                Close case study
              </button>
            </div>

            <p className="clone-dialog__foot mono">
              Repository: {project.fullName} · metadata synced live from GitHub
            </p>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
