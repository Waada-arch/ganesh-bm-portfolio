import { useCallback, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Project } from "../types";
import { pad2 } from "../lib/format";
import { ArrowUpRight, ExternalLink, Github } from "./Icons";
import ProjectModal from "./ProjectModal";
import SectionHead from "./SectionHead";

type Props = {
  projects: Project[];
};

export default function FeaturedProjects({ projects }: Props) {
  const [active, setActive] = useState<Project | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((project: Project) => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActive(project);
  }, []);

  const close = useCallback(() => {
    setActive(null);
    // Native <dialog> restores focus; this covers browsers that don't.
    window.setTimeout(() => openerRef.current?.focus?.(), 0);
  }, []);

  return (
    <section id="work" className="section featured" aria-labelledby="work-title">
      <div className="container">
        <SectionHead
          id="work-title"
          index="06"
          label="Featured Projects"
          title={
            <>
              Selected work, where the <em className="serif">idea meets the build.</em>
            </>
          }
          lede="Three projects taken from first sketch to working product. Open a case study for the architecture, decisions and stack behind it."
        />

        <div className="features">
          {projects.map((project, i) => (
            <article
              key={project.id}
              className={`feature${i % 2 === 1 ? " feature--flip" : ""}`}
              style={{ "--accent": project.accent } as CSSProperties}
              data-reveal
            >
              <button
                type="button"
                className="feature__media"
                onClick={() => open(project)}
                aria-label={`Open the ${project.title} case study`}
                data-cursor="Open case"
              >
                <img
                  className="feature__img"
                  src={project.cover}
                  alt={`${project.title} — ${project.subtitle || project.category}`}
                  style={{ objectPosition: project.coverPosition || "center center" }}
                  loading="lazy"
                  decoding="async"
                  width={1440}
                  height={900}
                />
                <span className="feature__shade" aria-hidden="true" />
                <span className="feature__index mono">Case study / {pad2(i + 1)}</span>
                <span className="feature__chip mono">{project.category}</span>
                <span className="feature__open" aria-hidden="true">
                  <span>Open case study</span>
                  <ArrowUpRight size={18} />
                </span>
              </button>

              <div className="feature__body">
                <span className="feature__ghost mono" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <div className="feature__meta mono">
                  <span>{project.year}</span>
                  <span className="feature__meta-dot" aria-hidden="true" />
                  <span>{project.tech.slice(0, 3).join(" · ")}</span>
                </div>

                <h3 className="feature__title">
                  <button
                    type="button"
                    className="feature__title-btn"
                    onClick={() => open(project)}
                    data-cursor="Open case"
                  >
                    {project.title}
                    <ArrowUpRight size={26} />
                  </button>
                </h3>
                {project.subtitle ? <p className="feature__subtitle serif">{project.subtitle}</p> : null}
                <p className="feature__desc">{project.description}</p>

                {project.highlights.length > 0 ? (
                  <ul className="feature__points" aria-label={`${project.title} highlights`}>
                    {project.highlights.slice(0, 3).map((highlight, index) => (
                      <li key={highlight}>
                        <span className="mono" aria-hidden="true">
                          {pad2(index + 1)}
                        </span>
                        <p>{highlight}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <ul className="chip-list feature__tech" aria-label={`${project.title} technologies`}>
                  {project.tech.map((tech) => (
                    <li key={tech} className="chip mono">
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="feature__actions">
                  <button type="button" className="btn btn--ink" onClick={() => open(project)}>
                    Open case study
                    <ArrowUpRight size={17} />
                  </button>
                  {project.demoUrl ? (
                    <a
                      className="btn btn--ghost"
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="Visit"
                    >
                      {project.demoLabel || "Live demo"}
                      <ExternalLink size={16} />
                    </a>
                  ) : null}
                  <a
                    className="icon-btn"
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} source code on GitHub`}
                  >
                    <Github size={18} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProjectModal project={active} onClose={close} />
    </section>
  );
}
