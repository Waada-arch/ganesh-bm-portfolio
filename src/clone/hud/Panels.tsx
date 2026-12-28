import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import {
  ACHIEVEMENTS,
  AGENT_CAPABILITIES,
  AGENT_STEPS,
  CERTIFICATIONS,
  EDUCATION,
  IDENTITY,
  JOBS,
  ML_FOCUS,
  SKILL_GROUPS
} from "../../data/profile";
import type { Project, SkillGroup } from "../../types";
import type { useGitHubProjects } from "../../hooks/useGitHub";
import { formatRelativeTime, formatSyncTime } from "../../lib/format";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Refresh
} from "../../components/Icons";
import { STOPS } from "../data";
import type { CraftTab, RecordTab, WorkTab } from "../store";
import { useCloneStore } from "../store";
import { audioEngine } from "../audio/AudioEngine";

export type GitHubBundle = ReturnType<typeof useGitHubProjects>;

const GITHUB_PROFILE = "https://github.com/Waada-arch?tab=repositories";

/* ------------------------------- panel chrome ------------------------------ */

function PanelNav() {
  const activeStop = useCloneStore((s) => s.activeStop);
  const goToStop = useCloneStore((s) => s.goToStop);
  const prev = activeStop > 0 ? STOPS[activeStop - 1] : null;
  const next = activeStop < STOPS.length - 1 ? STOPS[activeStop + 1] : null;
  return (
    <footer className="clone-panel__foot">
      <button
        type="button"
        className="clone-panel__step"
        disabled={!prev}
        onClick={() => {
          if (!prev) return;
          audioEngine.sfx("click");
          goToStop(activeStop - 1);
        }}
      >
        <span aria-hidden="true">←</span>
        <span>
          <small className="mono">Prev</small>
          <strong>{prev ? prev.label : "Start"}</strong>
        </span>
      </button>
      <span className="clone-panel__count mono">
        {STOPS[activeStop]?.index} / {String(STOPS.length).padStart(2, "0")}
      </span>
      <button
        type="button"
        className="clone-panel__step clone-panel__step--next"
        disabled={!next}
        onClick={() => {
          if (!next) return;
          audioEngine.sfx("click");
          goToStop(activeStop + 1);
        }}
      >
        <span>
          <small className="mono">Next</small>
          <strong>{next ? next.label : "End"}</strong>
        </span>
        <span aria-hidden="true">→</span>
      </button>
    </footer>
  );
}

function Panel({
  variant,
  kicker,
  title,
  children,
  lead
}: {
  variant: string;
  kicker: string;
  title: ReactNode;
  children: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <aside className={`clone-panel clone-panel--${variant}`} aria-label={`${variant} panel`} data-stop={variant}>
      <header className="clone-panel__head">
        <p className="clone-panel__kicker mono">{kicker}</p>
        <h2 className="clone-panel__title" id="clone-stop-title">
          {title}
        </h2>
        {lead ? <p className="clone-panel__lead">{lead}</p> : null}
      </header>
      <div className="clone-panel__scroll" data-panel-scroll>
        {children}
      </div>
      <PanelNav />
    </aside>
  );
}

/* ------------------------------- home panel -------------------------------- */

function HomePanel() {
  const goToStop = useCloneStore((s) => s.goToStop);
  return (
    <aside className="clone-panel clone-panel--home" aria-label="Introduction" data-stop="home">
      <div className="clone-panel__scroll clone-home__scroll" data-panel-scroll>
        <div className="clone-home__id">
          <p className="clone-panel__kicker mono">Hello, I&apos;m</p>
          <h2 className="clone-panel__title clone-panel__title--home" id="clone-stop-title">
            Ganesh <em>BM</em>
          </h2>
          <p className="clone-home__role">Creative AI/ML Engineer · AI Agent Developer</p>
        </div>
        <p className="clone-panel__lead clone-home__lead">{IDENTITY.intro}</p>
        <div className="clone-home__meta">
          <span className="mono">
            <MapPin size={14} /> Karnataka, India · IST
          </span>
          <span className="mono">
            <span className="clone-dot" aria-hidden="true" /> MCA · VTU · 8.69 CGPA
          </span>
        </div>
        <div className="clone-actions clone-home__actions">
          <button
            type="button"
            className="clone-btn clone-btn--primary"
            onClick={() => {
              audioEngine.sfx("click");
              goToStop(4, { tab: "featured" });
            }}
          >
            View selected work <ArrowRight size={17} />
          </button>
          <a className="clone-btn" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
            <Download size={16} /> Résumé
          </a>
          <a className="clone-btn" href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
            <Github size={16} /> GitHub
          </a>
        </div>
        <p className="clone-home__hint mono">Scroll, swipe or use ↑ ↓ to travel Bengaluru → Mysuru</p>
      </div>
      <PanelNav />
    </aside>
  );
}

/* ------------------------------- about panel ------------------------------- */

function AboutPanel() {
  const facts = [
    { label: "Based in", value: "Karnataka, India", note: "IST · UTC+5:30" },
    { label: "Postgraduate", value: "MCA · VTU", note: "2023 — 2025 · 8.69 CGPA" },
    { label: "Experience", value: "3 roles", note: "Automation · Data science · ML" },
    { label: "Shipped work", value: "5 projects", note: "3 live demos" }
  ];
  const values = ["Clean data", "Observable pipelines", "Evaluated outputs", "Trustworthy interfaces"];
  return (
    <Panel
      variant="about"
      kicker="Cubbon Garden · Bengaluru"
      title={
        <>
          Engineer, builder, <em>curious mind</em>
        </>
      }
    >
      <div className="clone-about__copy">
        {IDENTITY.aboutParagraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 28)}>{paragraph}</p>
        ))}
      </div>
      <dl className="clone-facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="mono">{fact.label}</dt>
            <dd>
              <strong>{fact.value}</strong>
              <small>{fact.note}</small>
            </dd>
          </div>
        ))}
      </dl>
      <div className="clone-values">
        <h3 className="mono">What I care about</h3>
        <ul>
          {values.map((value) => (
            <li key={value}>
              <Check size={15} /> {value}
            </li>
          ))}
        </ul>
      </div>
      <p className="clone-pull serif">
        “The practical side of intelligence: clean data, observable pipelines, evaluated outputs.”
      </p>
    </Panel>
  );
}

/* ------------------------------- craft panel ------------------------------- */

const CRAFT_TABS: { id: CraftTab; label: string; title: ReactNode }[] = [
  { id: "skills", label: "Skills", title: <>Technical <em>Skills</em></> },
  { id: "aiml", label: "AI & ML", title: <>AI & <em>Machine Learning</em></> },
  { id: "agents", label: "AI Agents", title: <>AI Agent <em>Development</em></> }
];

const CRAFT_TAB_IDS = CRAFT_TABS.map((tab) => tab.id);

function SkillCard({ group, index }: { group: SkillGroup; index: number }) {
  return (
    <details className="clone-skill" open={index === 0}>
      <summary>
        <span className="clone-skill__num mono">{String(index + 1).padStart(2, "0")}</span>
        <span className="clone-skill__head">
          <strong>{group.title}</strong>
          <small>{group.summary}</small>
        </span>
        <span className="clone-skill__plus" aria-hidden="true" />
      </summary>
      <ul className="chip-list clone-chips" aria-label={`${group.title} skills`}>
        {group.tags.map((tag) => (
          <li key={tag} className="chip chip--sm mono">
            {tag}
          </li>
        ))}
      </ul>
    </details>
  );
}

function AgentLoop() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useCloneStore((s) => s.reducedMotion);
  const step = AGENT_STEPS[active];

  useEffect(() => {
    if (!playing || reducedMotion) return undefined;
    const timer = window.setInterval(() => setActive((prev) => (prev + 1) % AGENT_STEPS.length), 4200);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion]);

  const select = (index: number) => {
    setActive(index);
    setPlaying(false);
    audioEngine.sfx("click");
  };

  return (
    <div className="clone-loop">
      <div className="clone-loop__top">
        <h3 className="mono">The five-phase agent loop</h3>
        <button
          type="button"
          className="clone-loop__play mono"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          disabled={reducedMotion}
        >
          {reducedMotion ? "Reduced motion" : playing ? "Pause loop" : "Play loop"}
        </button>
      </div>
      <div className="clone-loop__body">
        <div className="clone-loop__orbit" role="group" aria-label="Agent workflow phases">
          <svg className="clone-loop__ring" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="72" />
            <circle cx="100" cy="100" r="46" className="is-dashed" />
          </svg>
          <span className="clone-loop__core" aria-hidden="true">
            <span className="mono">AGENT</span>
            <strong>{String(active + 1).padStart(2, "0")}</strong>
          </span>
          {AGENT_STEPS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`clone-loop__node${index === active ? " is-active" : ""}`}
              style={{ left: `${item.x}%`, top: `${item.y}%` } as CSSProperties}
              onClick={() => select(index)}
              aria-pressed={index === active}
              aria-label={`${item.label}: ${item.title}`}
            >
              <span className="mono">{String(index + 1).padStart(2, "0")}</span>
              {item.label}
            </button>
          ))}
        </div>
        <div className="clone-loop__detail" aria-live="polite">
          <p className="clone-loop__eyebrow mono">
            Phase {String(active + 1).padStart(2, "0")} / {String(AGENT_STEPS.length).padStart(2, "0")} · {step.label}
          </p>
          <h4>{step.title}</h4>
          <p>{step.description}</p>
          <ul className="chip-list clone-chips">
            {step.tools.map((tool) => (
              <li key={tool} className="chip chip--sm mono">
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="clone-capabilities">
        {AGENT_CAPABILITIES.map((cap) => (
          <article key={cap.title}>
            <h4>{cap.title}</h4>
            <p>{cap.description}</p>
            <ul className="chip-list clone-chips">
              {cap.tags.map((tag) => (
                <li key={tag} className="chip chip--sm mono">
                  {tag}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

function CraftPanel() {
  const tab = useCloneStore((s) => s.craftTab);
  const setTab = useCloneStore((s) => s.setCraftTab);
  const activeTab = CRAFT_TABS.find((t) => t.id === tab) ?? CRAFT_TABS[0];

  const onTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = CRAFT_TAB_IDS.indexOf(tab);
    let next = idx;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (idx + 1) % CRAFT_TAB_IDS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (idx - 1 + CRAFT_TAB_IDS.length) % CRAFT_TAB_IDS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = CRAFT_TAB_IDS.length - 1;
    else return;
    event.preventDefault();
    const id = CRAFT_TAB_IDS[next];
    const changed = id !== tab;
    setTab(id);
    audioEngine.sfx(changed ? "skills" : "click");
    requestAnimationFrame(() => document.getElementById(`clone-craft-tab-${id}`)?.focus());
  };

  return (
    <aside className="clone-panel clone-panel--craft" aria-label="Craft panel" data-stop="craft">
      <header className="clone-panel__head">
        <p className="clone-panel__kicker mono">Tech corridor · Bengaluru</p>
        <h2 className="clone-panel__title" id="clone-stop-title">
          {activeTab.title}
        </h2>
      </header>
      <div className="clone-tabs" role="tablist" aria-label="Craft sections" onKeyDown={onTabKeys}>
        {CRAFT_TABS.map((item) => (
          <button
            key={item.id}
            id={`clone-craft-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls="clone-craft-panel"
            tabIndex={tab === item.id ? 0 : -1}
            className={`clone-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => {
              const changed = item.id !== tab;
              setTab(item.id);
              audioEngine.sfx(changed ? "skills" : "click");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="clone-panel__scroll"
        id="clone-craft-panel"
        role="tabpanel"
        aria-labelledby={`clone-craft-tab-${tab}`}
        data-panel-scroll
      >
        {tab === "skills" ? (
          <div className="clone-skills">
            <p className="clone-panel__lead">
              Nine skill groups, from languages and full-stack web engineering to applied AI, automation, quality engineering and security.
            </p>
            {SKILL_GROUPS.map((group, index) => (
              <SkillCard key={group.id} group={group} index={index} />
            ))}
          </div>
        ) : null}

        {tab === "aiml" ? (
          <div className="clone-aiml">
            <p className="clone-panel__lead">
              Applied machine learning where data preparation, modelling and evaluation meet decision-ready visual analytics.
            </p>
            <div className="clone-aiml__cards">
              {ML_FOCUS.map((item, index) => (
                <article key={item.title} className="clone-aiml__card">
                  <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul className="chip-list clone-chips">
                    {item.tools.map((tool) => (
                      <li key={tool} className="chip chip--sm mono">
                        {tool}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="clone-aiml__stack">
              <h3 className="mono">Working toolkit</h3>
              <ul className="chip-list clone-chips">
                {SKILL_GROUPS[1].tags.map((tag) => (
                  <li key={tag} className="chip chip--sm mono">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        {tab === "agents" ? <AgentLoop /> : null}
      </div>
      <PanelNav />
    </aside>
  );
}

/* ------------------------------- record panel ------------------------------ */

const RECORD_TABS: { id: RecordTab; label: string; title: ReactNode }[] = [
  { id: "experience", label: "Experience", title: <>Work <em>Experience</em></> },
  { id: "education", label: "Education", title: <>Education & <em>credentials</em></> }
];
const RECORD_TAB_IDS = RECORD_TABS.map((tab) => tab.id);

function RecordPanel() {
  const tab = useCloneStore((s) => s.recordTab);
  const setTab = useCloneStore((s) => s.setRecordTab);
  const activeTab = RECORD_TABS.find((t) => t.id === tab) ?? RECORD_TABS[0];

  const onTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = RECORD_TAB_IDS.indexOf(tab);
    let next = idx;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (idx + 1) % RECORD_TAB_IDS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (idx - 1 + RECORD_TAB_IDS.length) % RECORD_TAB_IDS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = RECORD_TAB_IDS.length - 1;
    else return;
    event.preventDefault();
    const id = RECORD_TAB_IDS[next];
    setTab(id);
    audioEngine.sfx("click");
    requestAnimationFrame(() => document.getElementById(`clone-record-tab-${id}`)?.focus());
  };

  return (
    <aside className="clone-panel clone-panel--record" aria-label="Track record panel" data-stop="record">
      <header className="clone-panel__head">
        <p className="clone-panel__kicker mono">Palace gateway · Mysuru</p>
        <h2 className="clone-panel__title" id="clone-stop-title">
          {activeTab.title}
        </h2>
      </header>
      <div className="clone-tabs" role="tablist" aria-label="Track record sections" onKeyDown={onTabKeys}>
        {RECORD_TABS.map((item) => (
          <button
            key={item.id}
            id={`clone-record-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls="clone-record-panel"
            tabIndex={tab === item.id ? 0 : -1}
            className={`clone-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => {
              setTab(item.id);
              audioEngine.sfx("click");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="clone-panel__scroll"
        id="clone-record-panel"
        role="tabpanel"
        aria-labelledby={`clone-record-tab-${tab}`}
        data-panel-scroll
      >
        {tab === "experience" ? (
          <div className="clone-timeline">
            {JOBS.map((job, index) => (
              <article key={job.company} className="clone-job">
                <header className="clone-job__head">
                  <span className="clone-job__dot" aria-hidden="true" />
                  <div>
                    <p className="clone-job__period mono">{job.period}</p>
                    <h3>{job.role}</h3>
                    <p className="clone-job__company">
                      {job.company} <span>· {job.location}</span>
                    </p>
                  </div>
                  <span className="clone-job__num mono">{String(index + 1).padStart(2, "0")}</span>
                </header>
                <p className="clone-job__summary">{job.summary}</p>
                <ul className="clone-job__bullets">
                  {job.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <ul className="chip-list clone-chips">
                  {job.tags.map((tag) => (
                    <li key={tag} className="chip chip--sm mono">
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="clone-education">
            <div className="clone-degrees">
              {EDUCATION.map((degree) => (
                <article key={degree.degree} className="clone-degree">
                  <div className="clone-degree__grade">
                    <strong>{degree.grade}</strong>
                    <span className="mono">{degree.gradeLabel}</span>
                  </div>
                  <div>
                    <p className="mono clone-degree__period">{degree.period}</p>
                    <h3>{degree.degree}</h3>
                    <p className="clone-degree__field">{degree.field}</p>
                    <p className="clone-degree__school">
                      {degree.institution} · {degree.location}
                    </p>
                    <p className="clone-degree__note">{degree.note}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="clone-certs">
              <h3 className="mono">Certifications</h3>
              <ul>
                {CERTIFICATIONS.map((cert) => (
                  <li key={cert.title}>
                    <Award size={17} />
                    <span>
                      <strong>{cert.title}</strong>
                      <small>{cert.issuer}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="clone-certs">
              <h3 className="mono">Achievements</h3>
              <ul>
                {ACHIEVEMENTS.map((item) => (
                  <li key={item}>
                    <Check size={17} />
                    <span>
                      <strong>{item}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
      <PanelNav />
    </aside>
  );
}

/* -------------------------------- work panel ------------------------------- */

const WORK_TABS: { id: WorkTab; label: string; title: ReactNode }[] = [
  { id: "featured", label: "Featured Projects", title: <>Selected <em>work</em></> },
  { id: "github", label: "GitHub Library", title: <>Live from <em>GitHub</em></> }
];
const WORK_TAB_IDS = WORK_TABS.map((tab) => tab.id);

function WorkPanel({ github }: { github: GitHubBundle }) {
  const tab = useCloneStore((s) => s.workTab);
  const setTab = useCloneStore((s) => s.setWorkTab);
  const openProject = useCloneStore((s) => s.openProject);
  const [filter, setFilter] = useState("all");
  const activeTab = WORK_TABS.find((t) => t.id === tab) ?? WORK_TABS[0];
  const { data, status, refreshing, error, refresh } = github;

  const featured = useMemo(() => data.projects.filter((p) => p.featured), [data.projects]);
  const library = useMemo(() => data.projects.filter((p) => !p.featured), [data.projects]);
  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of library) {
      const key = project.language || "Other";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [library]);
  const visible = useMemo(
    () => (filter === "all" ? library : library.filter((p) => (p.language || "Other") === filter)),
    [library, filter]
  );

  const onTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = WORK_TAB_IDS.indexOf(tab);
    let next = idx;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (idx + 1) % WORK_TAB_IDS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (idx - 1 + WORK_TAB_IDS.length) % WORK_TAB_IDS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = WORK_TAB_IDS.length - 1;
    else return;
    event.preventDefault();
    const id = WORK_TAB_IDS[next];
    setTab(id);
    audioEngine.sfx("click");
    requestAnimationFrame(() => document.getElementById(`clone-work-tab-${id}`)?.focus());
  };

  const statusLabel =
    status === "live"
      ? `Live from GitHub · synced ${formatSyncTime(data.syncedAt)}`
      : status === "loading"
        ? "Syncing live repositories…"
        : "Cached snapshot · live sync unavailable";

  const openCase = (project: Project) => {
    audioEngine.sfx("open");
    openProject(project);
  };

  return (
    <aside className="clone-panel clone-panel--work" aria-label="Work panel" data-stop="work">
      <header className="clone-panel__head">
        <p className="clone-panel__kicker mono">Mysore Palace forecourt · Mysuru</p>
        <h2 className="clone-panel__title" id="clone-stop-title">
          {activeTab.title}
        </h2>
      </header>
      <div className="clone-tabs" role="tablist" aria-label="Work sections" onKeyDown={onTabKeys}>
        {WORK_TABS.map((item) => (
          <button
            key={item.id}
            id={`clone-work-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls="clone-work-panel"
            tabIndex={tab === item.id ? 0 : -1}
            className={`clone-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => {
              setTab(item.id);
              audioEngine.sfx("click");
            }}
          >
            {item.label}
            <span className="mono">{item.id === "featured" ? String(featured.length).padStart(2, "0") : String(library.length).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
      <div
        className="clone-panel__scroll"
        id="clone-work-panel"
        role="tabpanel"
        aria-labelledby={`clone-work-tab-${tab}`}
        data-panel-scroll
      >
        {tab === "featured" ? (
          <div className="clone-featured">
            <p className="clone-panel__lead">
              Three case studies spanning computer vision, 3D learning and generative biology — each with source and live demo where available.
            </p>
            {featured.map((project, index) => (
              <article key={project.id} className="clone-feature" style={{ "--accent": project.accent } as CSSProperties}>
                <button
                  type="button"
                  className="clone-feature__media"
                  onClick={() => openCase(project)}
                  aria-label={`Open ${project.title} case study`}
                >
                  <img
                    src={project.cover}
                    alt={`${project.title} preview`}
                    style={{ objectPosition: project.coverPosition || "center center" }}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    width={1440}
                    height={900}
                  />
                  <span className="clone-feature__shade" aria-hidden="true" />
                  <span className="clone-feature__index mono">0{index + 1}</span>
                  <span className="clone-feature__cat mono">{project.category}</span>
                </button>
                <div className="clone-feature__body">
                  <div className="clone-feature__top">
                    <div>
                      <h3>{project.title}</h3>
                      <p className="clone-feature__sub">{project.subtitle}</p>
                    </div>
                    <span className="mono clone-feature__year">{project.year}</span>
                  </div>
                  <p className="clone-feature__desc">{project.description}</p>
                  {project.highlights.length > 0 ? (
                    <ul className="clone-feature__points">
                      {project.highlights.slice(0, 2).map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                  <ul className="chip-list clone-chips" aria-label={`${project.title} technologies`}>
                    {project.tech.slice(0, 6).map((tech) => (
                      <li key={tech} className="chip chip--sm mono">
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <div className="clone-feature__actions">
                    <button type="button" className="clone-btn clone-btn--primary clone-btn--sm" onClick={() => openCase(project)}>
                      Open case study <ArrowUpRight size={15} />
                    </button>
                    {project.demoUrl ? (
                      <a className="clone-btn clone-btn--sm" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        {project.demoLabel || "Live demo"} <ExternalLink size={14} />
                      </a>
                    ) : null}
                    <a className="clone-btn clone-btn--sm" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      <Github size={14} /> Source
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="clone-gh">
            <p className="clone-panel__lead">
              Eligible public repositories from @Waada-arch, fetched live on every load. Empty repos, forks, duplicates and the repo named “v” are filtered out automatically.
            </p>
            <div className="clone-gh__bar">
              <p className="clone-gh__status mono" role="status" aria-live="polite">
                <span className={`clone-gh__dot is-${status}${refreshing ? " is-spinning" : ""}`} aria-hidden="true" />
                {refreshing && status === "live" ? "Refreshing from GitHub…" : statusLabel}
              </p>
              <button type="button" className="clone-gh__refresh mono" onClick={refresh} disabled={refreshing} aria-label="Refresh repositories from GitHub">
                <Refresh size={14} className={refreshing ? "is-spinning" : ""} />
                {refreshing ? "Syncing" : "Refresh"}
              </button>
            </div>
            {status === "fallback" ? (
              <div className="clone-gh__notice" role="status">
                <p>
                  <strong>Showing the last synced snapshot.</strong>{" "}
                  {error ? `Live GitHub service unavailable (${error}).` : "Live GitHub service unavailable."}
                </p>
                <button type="button" className="clone-gh__retry mono" onClick={refresh} disabled={refreshing}>
                  Try again
                </button>
              </div>
            ) : null}
            {languages.length > 0 ? (
              <div className="clone-gh__filters" role="group" aria-label="Filter repositories by language">
                <button
                  type="button"
                  className={`clone-gh__filter mono${filter === "all" ? " is-active" : ""}`}
                  aria-pressed={filter === "all"}
                  onClick={() => {
                    setFilter("all");
                    audioEngine.sfx("click");
                  }}
                >
                  All <span>{library.length}</span>
                </button>
                {languages.map(([language, count]) => (
                  <button
                    key={language}
                    type="button"
                    className={`clone-gh__filter mono${filter === language ? " is-active" : ""}`}
                    aria-pressed={filter === language}
                    onClick={() => {
                      setFilter(language);
                      audioEngine.sfx("click");
                    }}
                  >
                    {language} <span>{count}</span>
                  </button>
                ))}
              </div>
            ) : null}
            {visible.length > 0 ? (
              <div className="clone-gh__grid">
                {visible.map((project) => (
                  <article key={project.id} className="clone-gh-card" style={{ "--accent": project.accent } as CSSProperties}>
                    <a className="clone-gh-card__media" href={project.repoUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={`${project.title} repository on GitHub`}>
                      <img src={project.cover} alt={`${project.title} preview`} style={{ objectPosition: project.coverPosition || "center center" }} loading="lazy" decoding="async" width={1440} height={900} />
                      <span className="clone-feature__shade" aria-hidden="true" />
                      <span className="clone-gh-card__cat mono">{project.category}</span>
                    </a>
                    <div className="clone-gh-card__body">
                      <div className="clone-gh-card__meta mono">
                        <span>{project.year}</span>
                        <span>Updated {formatRelativeTime(project.pushedAt)}</span>
                      </div>
                      <h3>
                        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                          {project.title}
                        </a>
                      </h3>
                      {project.subtitle ? <p className="clone-gh-card__sub">{project.subtitle}</p> : null}
                      <p className="clone-gh-card__desc">{project.description}</p>
                      {project.highlights.length > 0 ? (
                        <ul className="clone-gh-card__points">
                          {project.highlights.slice(0, 2).map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      ) : null}
                      <ul className="chip-list clone-chips">
                        {project.tech.slice(0, 4).map((tech) => (
                          <li key={tech} className="chip chip--sm mono">
                            {tech}
                          </li>
                        ))}
                      </ul>
                      <div className="clone-gh-card__foot">
                        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                          <Github size={15} /> Repository
                        </a>
                        {project.demoUrl ? (
                          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                            {project.demoLabel || "Live demo"} <ExternalLink size={14} />
                          </a>
                        ) : (
                          <span className="mono clone-gh-card__lang">
                            <i aria-hidden="true" /> {project.language || "Code"}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
                <a className="clone-gh-cta" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
                  <span className="clone-gh-cta__top">
                    <Github size={28} />
                    <span className="mono">github.com/Waada-arch</span>
                  </span>
                  <span className="clone-gh-cta__body">
                    <strong>
                      More experiments live on <em>GitHub.</em>
                    </strong>
                    <small>New eligible repositories appear automatically — no rebuild, no manual list.</small>
                  </span>
                  <span className="clone-btn clone-btn--primary clone-btn--sm">
                    Browse all repositories <ArrowUpRight size={15} />
                  </span>
                </a>
              </div>
            ) : (
              <div className="clone-gh__empty" role="status">
                <Github size={26} />
                <h3>{library.length === 0 ? "No library repositories yet." : "No repositories match this filter."}</h3>
                <p>
                  {library.length === 0
                    ? "The live GitHub library is empty or the sync is still running."
                    : "Try another language filter to see the rest of the library."}
                </p>
                {library.length > 0 ? (
                  <button type="button" className="clone-btn clone-btn--primary clone-btn--sm" onClick={() => setFilter("all")}>
                    Show all repositories
                  </button>
                ) : (
                  <a className="clone-btn clone-btn--primary clone-btn--sm" href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
                    Open GitHub profile <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            )}
            {visible.length > 0 ? (
              <p className="clone-gh__fine mono">
                {visible.length} shown · {library.length} eligible public {library.length === 1 ? "repository" : "repositories"} ·{" "}
                <a href="https://github.com/Waada-arch" target="_blank" rel="noopener noreferrer">
                  @Waada-arch <ArrowUpRight size={12} />
                </a>
              </p>
            ) : null}
          </div>
        )}
      </div>
      <PanelNav />
    </aside>
  );
}

/* ------------------------------- contact panel ----------------------------- */

async function copyToClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function ContactPanel() {
  const [copied, setCopied] = useState<"idle" | "ok" | "error">("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const copyEmail = async () => {
    const ok = await copyToClipboard(IDENTITY.email);
    setCopied(ok ? "ok" : "error");
    audioEngine.sfx(ok ? "copy" : "click");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 2800);
  };

  return (
    <aside className="clone-panel clone-panel--contact" aria-label="Contact panel" data-stop="contact">
      <header className="clone-panel__head">
        <p className="clone-panel__kicker mono">Rooftop at dusk · Mysuru</p>
        <h2 className="clone-panel__title" id="clone-stop-title">
          Let&apos;s build the <em>next thing</em>
        </h2>
      </header>
      <div className="clone-panel__scroll" data-panel-scroll>
        <p className="clone-panel__lead">
          Have an AI/ML, agent or automation problem worth solving? Whether it is a full-time role, a collaboration or a
          tricky workflow, my inbox is open.
        </p>
        <div className="clone-contact__mail">
          <span className="mono">Email</span>
          <a href={`mailto:${IDENTITY.email}`} className="clone-contact__email">
            {IDENTITY.email}
          </a>
          <div className="clone-contact__mail-actions">
            <button
              type="button"
              className="clone-btn clone-btn--primary"
              onClick={() => void copyEmail()}
            >
              {copied === "ok" ? <Check size={17} /> : <Copy size={17} />}
              {copied === "ok" ? "Copied!" : "Copy email"}
            </button>
            <a className="clone-btn" href={`mailto:${IDENTITY.email}`}>
              <Mail size={16} /> Write an email
            </a>
          </div>
          <p className="clone-contact__live mono" role="status" aria-live="polite">
            {copied === "ok"
              ? "Email address copied to clipboard."
              : copied === "error"
                ? `Couldn't copy automatically — email ${IDENTITY.email}`
                : ""}
          </p>
        </div>

        <ul className="clone-contact__links">
          <li>
            <a href={IDENTITY.phoneHref}>
              <span className="clone-contact__icon">
                <Phone size={18} />
              </span>
              <span>
                <small className="mono">Phone</small>
                <strong>{IDENTITY.phone}</strong>
              </span>
              <ArrowUpRight size={16} />
            </a>
          </li>
          <li>
            <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
              <span className="clone-contact__icon">
                <Linkedin size={18} />
              </span>
              <span>
                <small className="mono">LinkedIn</small>
                <strong>{IDENTITY.linkedinLabel}</strong>
              </span>
              <ArrowUpRight size={16} />
            </a>
          </li>
          <li>
            <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
              <span className="clone-contact__icon">
                <Github size={18} />
              </span>
              <span>
                <small className="mono">GitHub</small>
                <strong>{IDENTITY.githubLabel}</strong>
              </span>
              <ArrowUpRight size={16} />
            </a>
          </li>
        </ul>

        <div className="clone-contact__resume">
          <div>
            <strong>Prefer the one-page overview?</strong>
            <p>Experience, education, certifications and skills — straight from the résumé.</p>
          </div>
          <a className="clone-btn clone-btn--primary clone-btn--sm" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
            <Download size={15} /> Open résumé
          </a>
        </div>
        <p className="clone-contact__base mono">
          <MapPin size={13} /> {IDENTITY.location} · {IDENTITY.timezone}
        </p>
      </div>
      <PanelNav />
    </aside>
  );
}

/* --------------------------------- panels ---------------------------------- */

export default function Panels({ github }: { github: GitHubBundle }) {
  const activeStop = useCloneStore((s) => s.activeStop);
  const targetStop = useCloneStore((s) => s.targetStop);
  const travel = useCloneStore((s) => s.travel);
  const stop = STOPS[activeStop] ?? STOPS[0];
  const settled = !travel && activeStop === targetStop;

  if (!settled) return null;

  return (
    <div className="clone-panels" key={`${stop.id}-${activeStop}`}>
      {stop.id === "home" ? <HomePanel /> : null}
      {stop.id === "about" ? <AboutPanel /> : null}
      {stop.id === "craft" ? <CraftPanel /> : null}
      {stop.id === "record" ? <RecordPanel /> : null}
      {stop.id === "work" ? <WorkPanel github={github} /> : null}
      {stop.id === "contact" ? <ContactPanel /> : null}
    </div>
  );
}
