import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties, MouseEvent } from "react";
import type { Project } from "../types";
import { lockScroll, unlockScroll } from "../lib/motion";
import { ArrowUpRight, Close, ExternalLink, Github } from "./Icons";

type Props = {
  project: Project | null;
  onClose: () => void;
};

/**
 * Accessible case-study modal built on the native <dialog> element:
 * focus trapping, Esc-to-close, inert background and backdrop clicks come for free.
 */
export default function ProjectModal({ project, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (project) {
      lockScroll();
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute("open", "");
        }
      }
      return () => {
        unlockScroll();
        if (dialog.open) dialog.close();
      };
    }
    return undefined;
  }, [project]);

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else onClose();
  }, [onClose]);

  const onBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) requestClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="project-modal"
      aria-labelledby="project-modal-title"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={onBackdrop}
    >
      <button type="button" className="project-modal__close" onClick={requestClose} aria-label="Close case study">
        <Close size={20} />
      </button>

      {project ? (
        <div className="project-modal__scroll">
          <div className="project-modal__hero" style={{ "--accent": project.accent } as CSSProperties}>
            <img
              src={project.cover}
              alt={`${project.title} — ${project.subtitle || project.category}`}
              style={{ objectPosition: project.coverPosition || "center center" }}
              width={1440}
              height={900}
            />
            <span className="project-modal__hero-shade" aria-hidden="true" />
            <span className="project-modal__hero-tag mono">
              <span className="project-modal__hero-dot" aria-hidden="true" />
              Case study · {project.category}
            </span>
          </div>

          <div className="project-modal__body">
            <div className="project-modal__meta mono">
              <span>{project.year}</span>
              <span aria-hidden="true">/</span>
              <span>{project.tech.slice(0, 3).join(" · ")}</span>
            </div>

            <h2 id="project-modal-title" className="project-modal__title">
              {project.title}
            </h2>
            {project.subtitle ? <p className="project-modal__subtitle serif">{project.subtitle}</p> : null}
            <p className="project-modal__desc">{project.description}</p>

            {project.highlights.length > 0 ? (
              <div className="project-modal__section">
                <h3 className="project-modal__h3 mono">What&apos;s inside</h3>
                <ul className="project-modal__points">
                  {project.highlights.map((highlight, i) => (
                    <li key={highlight}>
                      <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                      <p>{highlight}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.gallery.length > 0 ? (
              <div className="project-modal__section">
                <h3 className="project-modal__h3 mono">Inside the build</h3>
                <div className="project-modal__gallery">
                  {project.gallery.map((image) => (
                    <figure key={image.src}>
                      <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                      <figcaption className="mono">{image.alt}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="project-modal__section">
              <h3 className="project-modal__h3 mono">Built with</h3>
              <ul className="chip-list" aria-label="Technologies used">
                {project.tech.map((tech) => (
                  <li key={tech} className="chip mono">
                    {tech}
                  </li>
                ))}
                {project.language && !project.tech.some((t) => t.toLowerCase() === project.language?.toLowerCase()) ? (
                  <li className="chip mono">{project.language}</li>
                ) : null}
              </ul>
            </div>

            <div className="project-modal__actions">
              {project.demoUrl ? (
                <a className="btn btn--ink" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  {project.demoLabel || "Live demo"}
                  <ExternalLink size={17} />
                </a>
              ) : null}
              <a className="btn btn--ghost" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                <Github size={17} />
                View source
                <ArrowUpRight size={15} />
              </a>
              <button type="button" className="project-modal__dismiss mono" onClick={requestClose}>
                Close case study
              </button>
            </div>

            <p className="project-modal__foot mono">
              Repository: {project.fullName} · metadata synced from GitHub
            </p>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
