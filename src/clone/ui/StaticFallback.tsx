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
import fallbackJson from "../../data/github-fallback.json";
import type { ProjectsResponse } from "../../types";
import { ArrowRight, ArrowUpRight, Download, ExternalLink, Github, Linkedin, Mail, MapPin } from "../../components/Icons";

const PROJECTS = (fallbackJson as unknown as ProjectsResponse).projects;

const SECTIONS = [
  ["about", "About"],
  ["skills", "Skills"],
  ["ai-ml", "AI & ML"],
  ["ai-agents", "AI Agents"],
  ["experience", "Experience"],
  ["work", "Work"],
  ["github", "GitHub"],
  ["education", "Education"],
  ["contact", "Contact"]
];

/**
 * Complete, crawlable text version of the portfolio.
 * Shown when WebGL is unavailable, when a visitor prefers reduced motion with no WebGL,
 * for the prerendered HTML snapshot, and as the accessible fallback for the 3D journey.
 */
export default function StaticFallback({ reason }: { reason?: "no-webgl" | "context-lost" | "error" }) {
  return (
    <main className="sf static-fallback" id="top" data-fallback="static">
      <header className="sf__top">
        <a className="sf__brand" href="#top" aria-label="Ganesh BM — home">
          <span className="sf__monogram">GB</span>
          <span>
            <strong>Ganesh BM</strong>
            <small className="mono">AI/ML Engineer · AI Agent Developer</small>
          </span>
        </a>
        <nav className="sf__nav" aria-label="Sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <a className="sf__classic mono" href="/classic">
          Classic view <ArrowUpRight size={13} />
        </a>
      </header>

      {reason ? (
        <p className="sf__notice mono" role="status">
          {reason === "no-webgl"
            ? "The 3D journey needs WebGL — here is the full text version."
            : reason === "context-lost"
              ? "The 3D scene stopped rendering, so we switched to the text version."
              : "Something interrupted the 3D scene — here is the full text version."}{" "}
          <a href="/classic">Open the classic site</a>
        </p>
      ) : null}

      <section className="sf__hero" aria-labelledby="sf-title">
        <div className="sf__hero-sun" aria-hidden="true" />
        <p className="sf__kicker mono">Bengaluru → Mysuru · Karnataka, India · IST</p>
        <h1 id="sf-title" className="sf__hero-title">
          Ganesh <em>BM</em>
        </h1>
        <p className="sf__hero-role">Creative AI/ML Engineer · AI Agent Developer</p>
        <p className="sf__hero-lead">{IDENTITY.intro}</p>
        <div className="sf__actions">
          <a className="sf__btn sf__btn--primary" href="#work">
            View selected work <ArrowRight size={17} />
          </a>
          <a className="sf__btn" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
            <Download size={16} /> Résumé
          </a>
          <a className="sf__btn" href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
            <Github size={16} /> GitHub
          </a>
          <a className="sf__btn" href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={16} /> LinkedIn
          </a>
        </div>
        <dl className="sf__stats">
          <div>
            <dt className="mono">Role</dt>
            <dd>Creative AI/ML Engineer</dd>
          </div>
          <div>
            <dt className="mono">Focus</dt>
            <dd>AI Agents · Applied ML · Automation</dd>
          </div>
          <div>
            <dt className="mono">Postgraduate</dt>
            <dd>MCA · VTU · 8.69 CGPA</dd>
          </div>
          <div>
            <dt className="mono">Shipped</dt>
            <dd>5 projects · 3 live demos</dd>
          </div>
        </dl>
      </section>

      <section className="sf__section" id="about" aria-labelledby="sf-about-title">
        <p className="sf__eyebrow mono">01 · About</p>
        <h2 id="sf-about-title">
          <span className="sf__sr">About Ganesh BM</span>
          <span aria-hidden="true">
            Engineer, builder, <em>curious mind</em>
          </span>
        </h2>
        {IDENTITY.aboutParagraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 30)} className="sf__paragraph">
            {paragraph}
          </p>
        ))}
        <div className="sf__cards sf__cards--four">
          <article>
            <h3>Based in</h3>
            <p>Karnataka, India · IST (UTC+5:30)</p>
          </article>
          <article>
            <h3>Postgraduate</h3>
            <p>Master of Computer Applications · Visvesvaraya Technological University · 2023 — 2025 · 8.69 CGPA</p>
          </article>
          <article>
            <h3>Experience</h3>
            <p>3 roles across automation, data science and applied machine learning</p>
          </article>
          <article>
            <h3>What I value</h3>
            <p>Clean data, observable pipelines, evaluated outputs and interfaces people can trust</p>
          </article>
        </div>
      </section>

      <section className="sf__section" id="skills" aria-labelledby="sf-skills-title">
        <p className="sf__eyebrow mono">02 · Craft</p>
        <h2 id="sf-skills-title">
          <span className="sf__sr">Technical Skills</span>
          <span aria-hidden="true">
            Technical <em>Skills</em>
          </span>
        </h2>
        <p className="sf__paragraph">
          Nine skill groups, from languages and full-stack web engineering to applied AI, automation, quality engineering
          and security.
        </p>
        <div className="sf__skill-grid">
          {SKILL_GROUPS.map((group, index) => (
            <article key={group.id} className="sf__skill">
              <p className="mono">{String(index + 1).padStart(2, "0")}</p>
              <h3>{group.title}</h3>
              <p>{group.summary}</p>
              <ul className="sf__chips" aria-label={`${group.title} skills`}>
                {group.tags.map((tag) => (
                  <li key={tag} className="mono">
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="sf__section" id="ai-ml" aria-labelledby="sf-aiml-title">
        <p className="sf__eyebrow mono">03 · Applied AI</p>
        <h2 id="sf-aiml-title">
          <span className="sf__sr">AI &amp; Machine Learning</span>
          <span aria-hidden="true">
            AI &amp; Machine <em>Learning</em>
          </span>
        </h2>
        <p className="sf__paragraph">
          Applied machine learning where data preparation, modelling and evaluation meet decision-ready visual analytics.
        </p>
        <div className="sf__cards sf__cards--three">
          {ML_FOCUS.map((item, index) => (
            <article key={item.title}>
              <p className="mono">{String(index + 1).padStart(2, "0")}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul className="sf__chips">
                {item.tools.map((tool) => (
                  <li key={tool} className="mono">
                    {tool}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="sf__toolkit">
          <h3 className="mono">Working toolkit</h3>
          <ul className="sf__chips">
            {SKILL_GROUPS[1].tags.map((tag) => (
              <li key={tag} className="mono">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sf__section" id="ai-agents" aria-labelledby="sf-agents-title">
        <p className="sf__eyebrow mono">04 · Agents</p>
        <h2 id="sf-agents-title">
          <span className="sf__sr">AI Agent Development</span>
          <span aria-hidden="true">
            AI Agent <em>Development</em>
          </span>
        </h2>
        <p className="sf__paragraph">
          A five-phase loop for building agents that reason, retrieve real context, act through tools and check their own
          work.
        </p>
        <ol className="sf__steps">
          {AGENT_STEPS.map((step, index) => (
            <li key={step.id}>
              <span className="sf__step-num mono">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <ul className="sf__chips">
                  {step.tools.map((tool) => (
                    <li key={tool} className="mono">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <div className="sf__cards sf__cards--three">
          {AGENT_CAPABILITIES.map((cap) => (
            <article key={cap.title}>
              <h3>{cap.title}</h3>
              <p>{cap.description}</p>
              <ul className="sf__chips">
                {cap.tags.map((tag) => (
                  <li key={tag} className="mono">
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="sf__section" id="experience" aria-labelledby="sf-exp-title">
        <p className="sf__eyebrow mono">05 · Track record</p>
        <h2 id="sf-exp-title">
          <span className="sf__sr">Work Experience</span>
          <span aria-hidden="true">
            Work <em>Experience</em>
          </span>
        </h2>
        <div className="sf__jobs">
          {JOBS.map((job) => (
            <article key={job.company} className="sf__job">
              <header>
                <p className="mono">{job.period}</p>
                <h3>{job.role}</h3>
                <p className="sf__job-company">
                  {job.company} <span>· {job.location}</span>
                </p>
              </header>
              <p>{job.summary}</p>
              <ul>
                {job.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <ul className="sf__chips">
                {job.tags.map((tag) => (
                  <li key={tag} className="mono">
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="sf__section" id="work" aria-labelledby="sf-work-title">
        <p className="sf__eyebrow mono">06 · Selected work</p>
        <h2 id="sf-work-title">
          <span className="sf__sr">Featured Projects</span>
          <span aria-hidden="true">
            Featured <em>Projects</em>
          </span>
        </h2>
        <p className="sf__paragraph">
          Three case studies spanning computer vision, 3D learning and generative biology — each with source and live demo
          where available.
        </p>
        <div className="sf__projects">
          {PROJECTS.filter((project) => project.featured).map((project) => (
            <article key={project.id} className="sf__project" style={{ ["--accent" as string]: project.accent }}>
              <a className="sf__project-media" href={project.demoUrl || project.repoUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={`${project.title} — open project`}>
                <img
                  src={project.cover}
                  alt={`${project.title} preview`}
                  style={{ objectPosition: project.coverPosition || "center center" }}
                  width={1440}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <div className="sf__project-body">
                <p className="mono">
                  {project.category} · {project.year}
                </p>
                <h3>{project.title}</h3>
                <p className="sf__project-sub">{project.subtitle}</p>
                <p>{project.description}</p>
                <ul className="sf__points">
                  {project.highlights.slice(0, 3).map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="sf__chips">
                  {project.tech.slice(0, 6).map((tech) => (
                    <li key={tech} className="mono">
                      {tech}
                    </li>
                  ))}
                </ul>
                <div className="sf__project-links">
                  {project.demoUrl ? (
                    <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                      {project.demoLabel || "Live demo"} <ExternalLink size={14} />
                    </a>
                  ) : null}
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                    <Github size={14} /> Source on GitHub
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="sf__section" id="github" aria-labelledby="sf-gh-title">
        <p className="sf__eyebrow mono">07 · Live library</p>
        <h2 id="sf-gh-title">
          <span className="sf__sr">GitHub Projects</span>
          <span aria-hidden="true">
            GitHub <em>Projects</em>
          </span>
        </h2>
        <p className="sf__paragraph">
          Eligible public repositories from{" "}
          <a href="https://github.com/Waada-arch?tab=repositories" target="_blank" rel="noopener noreferrer">
            @Waada-arch
          </a>
          , fetched live on every visit. Empty repos, forks, duplicates and the repo named &ldquo;v&rdquo; are filtered out
          automatically.
        </p>
        <div className="sf__github-grid">
          {PROJECTS.filter((project) => !project.featured).map((project) => (
            <article key={project.id} className="sf__gh-card">
              <p className="mono">
                {project.category} · {project.year}
              </p>
              <h3>
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                  {project.title}
                </a>
              </h3>
              <p>{project.description}</p>
              <ul className="sf__chips">
                {project.tech.slice(0, 5).map((tech) => (
                  <li key={tech} className="mono">
                    {tech}
                  </li>
                ))}
              </ul>
              <div className="sf__project-links">
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                  <Github size={14} /> Repository
                </a>
                {project.demoUrl ? (
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    {project.demoLabel || "Live demo"} <ExternalLink size={14} />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
        <a className="sf__btn sf__btn--ghost" href="https://github.com/Waada-arch?tab=repositories" target="_blank" rel="noopener noreferrer">
          Browse all repositories on GitHub <ArrowUpRight size={15} />
        </a>
      </section>

      <section className="sf__section" id="education" aria-labelledby="sf-edu-title">
        <p className="sf__eyebrow mono">08 · Education &amp; credentials</p>
        <h2 id="sf-edu-title">
          <span className="sf__sr">Education &amp; credentials</span>
          <span aria-hidden="true">
            Education &amp; <em>credentials</em>
          </span>
        </h2>
        <div className="sf__degrees">
          {EDUCATION.map((degree) => (
            <article key={degree.degree}>
              <p className="mono">{degree.period}</p>
              <h3>{degree.degree}</h3>
              <p className="sf__degree-field">{degree.field}</p>
              <p>
                {degree.institution} · {degree.location}
              </p>
              <p className="sf__degree-note">{degree.note}</p>
              <p className="sf__degree-grade">
                <strong>{degree.grade}</strong> {degree.gradeLabel}
              </p>
            </article>
          ))}
        </div>
        <div className="sf__cards sf__cards--two">
          <article>
            <h3 className="mono">Certifications</h3>
            <ul className="sf__list">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title}>
                  <strong>{cert.title}</strong>
                  <small>{cert.issuer}</small>
                </li>
              ))}
            </ul>
          </article>
          <article>
            <h3 className="mono">Achievements</h3>
            <ul className="sf__list">
              {ACHIEVEMENTS.map((item) => (
                <li key={item}>
                  <strong>{item}</strong>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="sf__section sf__contact" id="contact" aria-labelledby="sf-contact-title">
        <p className="sf__eyebrow mono">09 · Contact</p>
        <h2 id="sf-contact-title">
          Let&rsquo;s build the <em>next thing</em>
        </h2>
        <p className="sf__paragraph">
          Have an AI/ML, agent or automation problem worth solving? Whether it is a full-time role, a collaboration or a
          tricky workflow, my inbox is open.
        </p>
        <div className="sf__contact-grid">
          <a href={`mailto:${IDENTITY.email}`}>
            <Mail size={18} />
            <span>
              <small className="mono">Email</small>
              <strong>{IDENTITY.email}</strong>
            </span>
          </a>
          <a href={IDENTITY.phoneHref}>
            <span>
              <small className="mono">Phone</small>
              <strong>{IDENTITY.phone}</strong>
            </span>
          </a>
          <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={18} />
            <span>
              <small className="mono">LinkedIn</small>
              <strong>{IDENTITY.linkedinLabel}</strong>
            </span>
          </a>
          <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer">
            <Github size={18} />
            <span>
              <small className="mono">GitHub</small>
              <strong>{IDENTITY.githubLabel}</strong>
            </span>
          </a>
        </div>
        <div className="sf__actions">
          <a className="sf__btn sf__btn--primary" href={IDENTITY.resume} target="_blank" rel="noopener noreferrer">
            <Download size={16} /> Open résumé (PDF)
          </a>
          <a className="sf__btn" href="/classic">
            Open classic portfolio <ArrowUpRight size={15} />
          </a>
        </div>
        <p className="sf__base mono">
          <MapPin size={13} /> {IDENTITY.location} · {IDENTITY.timezone}
        </p>
      </section>

      <footer className="sf__footer">
        <p className="mono">© {new Date().getFullYear()} Ganesh BM · Original visuals, code and sound · No trackers, no cookies</p>
        <p className="mono">
          <a href="/classic">Classic view</a> · <a href="#top">Back to top</a>
        </p>
      </footer>
    </main>
  );
}
