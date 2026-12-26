import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Project } from "../types";
import { formatRelativeTime, formatSyncTime } from "../lib/format";
import { ArrowUpRight, ExternalLink, Github, Refresh } from "./Icons";
import SectionHead from "./SectionHead";

type Status = "loading" | "live" | "fallback";

type Props = {
  projects: Project[];
  status: Status;
  refreshing: boolean;
  error: string | null;
  syncedAt: string;
  refresh: () => void;
};

const GITHUB_PROFILE = "https://github.com/Waada-arch?tab=repositories";

export default function GitHubProjects({ projects, status, refreshing, error, syncedAt, refresh }: Props) {
  const [filter, setFilter] = useState("all");

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      const key = project.language || "Other";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [projects]);

  const visible = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((project) => (project.language || "Other") === filter);
  }, [projects, filter]);

  const statusLabel =
    status === "live"
      ? `Live from GitHub · synced ${formatSyncTime(syncedAt)}`
      : status === "loading"
        ? "Syncing live repositories…"
        : "Cached snapshot · live sync unavailable";

  return (
    <section id="github" className="section gh" aria-labelledby="github-title">
      <div className="container">
        <SectionHead
          id="github-title"
          index="07"
          label="GitHub Projects"
          title={
            <>
              More from the repository — <em className="serif">synced live.</em>
            </>
          }
          lede="Eligible public repositories from @Waada-arch, refreshed from GitHub on every load. Empty repos, forks, duplicates and the repo named “v” are filtered out automatically; the three featured case studies sit above."
        />

        <div className="gh__bar" data-reveal>
          <p className="gh__status mono" role="status" aria-live="polite">
            <span className={`gh__status-dot is-${status}${refreshing ? " is-spinning" : ""}`} aria-hidden="true" />
            {refreshing && status === "live" ? "Refreshing from GitHub…" : statusLabel}
          </p>

          <div className="gh__controls">
            {languages.length > 0 ? (
              <div className="gh__filters" role="group" aria-label="Filter repositories by language">
                <button
                  type="button"
                  className={`gh-filter mono${filter === "all" ? " is-active" : ""}`}
                  aria-pressed={filter === "all"}
                  onClick={() => setFilter("all")}
                >
                  All <span>{projects.length}</span>
                </button>
                {languages.map(([language, count]) => (
                  <button
                    key={language}
                    type="button"
                    className={`gh-filter mono${filter === language ? " is-active" : ""}`}
                    aria-pressed={filter === language}
                    onClick={() => setFilter(language)}
                  >
                    {language} <span>{count}</span>
                  </button>
                ))}
              </div>
            ) : null}

            <button type="button" className="gh__refresh mono" onClick={refresh} disabled={refreshing} aria-label="Refresh repositories from GitHub">
              <Refresh size={15} className={refreshing ? "is-spinning" : ""} />
              {refreshing ? "Syncing" : "Refresh"}
            </button>
          </div>
        </div>

        {status === "fallback" ? (
          <div className="gh__notice" role="status">
            <p>
              <strong>Showing the last synced snapshot.</strong>{" "}
              {error ? `The live GitHub service could not be reached (${error}).` : "The live GitHub service could not be reached."}{" "}
              New repositories will appear once the connection is restored.
            </p>
            <button type="button" className="gh__notice-btn mono" onClick={refresh} disabled={refreshing}>
              Try again
            </button>
          </div>
        ) : null}

        {visible.length > 0 ? (
          <div className="gh__grid" data-reveal-group>
            {visible.map((project) => (
              <article
                key={project.id}
                className="gh-card"
                style={{ "--accent": project.accent } as CSSProperties}
              >
                <a
                  className="gh-card__media"
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} repository on GitHub`}
                  tabIndex={-1}
                >
                  <img
                    src={project.cover}
                    alt={`${project.title} preview`}
                    style={{ objectPosition: project.coverPosition || "center center" }}
                    loading="lazy"
                    decoding="async"
                    width={1440}
                    height={900}
                  />
                  <span className="gh-card__shade" aria-hidden="true" />
                  <span className="gh-card__cat mono">{project.category}</span>
                  <span className="gh-card__ext" aria-hidden="true">
                    <ArrowUpRight size={18} />
                  </span>
                </a>

                <div className="gh-card__body">
                  <div className="gh-card__meta mono">
                    <span>{project.year}</span>
                    <span>Updated {formatRelativeTime(project.pushedAt)}</span>
                  </div>
                  <h3 className="gh-card__title">
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" data-cursor="GitHub">
                      {project.title}
                    </a>
                  </h3>
                  {project.subtitle ? <p className="gh-card__sub">{project.subtitle}</p> : null}
                  <p className="gh-card__desc">{project.description}</p>

                  {project.highlights.length > 0 ? (
                    <ul className="gh-card__points">
                      {project.highlights.slice(0, 2).map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  ) : null}

                  <ul className="chip-list gh-card__tech" aria-label={`${project.title} technologies`}>
                    {project.tech.slice(0, 5).map((tech) => (
                      <li key={tech} className="chip chip--sm mono">
                        {tech}
                      </li>
                    ))}
                    {project.tech.length > 5 ? <li className="chip chip--sm mono">+{project.tech.length - 5}</li> : null}
                  </ul>

                  <div className="gh-card__foot">
                    <a className="gh-link" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      <Github size={16} />
                      Repository
                    </a>
                    {project.demoUrl ? (
                      <a className="gh-link gh-link--demo" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        {project.demoLabel || "Live demo"}
                        <ExternalLink size={15} />
                      </a>
                    ) : (
                      <span className="gh-card__lang mono">
                        <span className="gh-card__lang-dot" aria-hidden="true" />
                        {project.language || "Code"}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}

            <a className="gh-card gh-card--cta" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
              <div className="gh-card__cta-top">
                <Github size={34} />
                <span className="mono">github.com/Waada-arch</span>
              </div>
              <div>
                <h3 className="gh-card__cta-title">
                  More experiments live on <em className="serif">GitHub.</em>
                </h3>
                <p className="gh-card__cta-text">
                  New eligible repositories show up here automatically — no rebuild, no manual list to maintain. Forked, empty and
                  duplicate repos stay out of the library.
                </p>
              </div>
              <span className="btn btn--paper gh-card__cta-btn">
                Browse all repositories
                <ArrowUpRight size={17} />
              </span>
              <span className="gh-card__cta-ghost mono" aria-hidden="true">
                GITHUB
              </span>
            </a>
          </div>
        ) : (
          <div className="gh__empty" role="status">
            <Github size={28} />
            <h3>{projects.length === 0 ? "No projects to show yet." : "No repositories match this filter."}</h3>
            <p>
              {projects.length === 0
                ? "The live GitHub library is empty or the sync is still running. Check back in a moment."
                : "Try another language filter to see the rest of the library."}
            </p>
            {projects.length > 0 ? (
              <button type="button" className="btn btn--ink" onClick={() => setFilter("all")}>
                Show all repositories
              </button>
            ) : (
              <a className="btn btn--ink" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
                Open GitHub profile
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        )}

        {visible.length > 0 ? (
          <p className="gh__fineprint mono">
            <span>{visible.length}</span> shown from the library · {projects.length} eligible public {projects.length === 1 ? "repository" : "repositories"} ·{" "}
            <a href="https://github.com/Waada-arch" target="_blank" rel="noopener noreferrer">
              @Waada-arch on GitHub <ArrowUpRight size={12} />
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
