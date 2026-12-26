import { IDENTITY } from "../data/profile";
import { ArrowRight, ArrowUpRight, Github, Linkedin, Mail } from "./Icons";
import SectionHead from "./SectionHead";

export default function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <SectionHead
          id="about-title"
          index="01"
          label="About Me"
          title={
            <>
              Curious by nature, <em className="serif">engineer</em> by craft.
            </>
          }
        />

        <div className="about__grid">
          <aside className="about__aside" data-reveal>
            <div className="profile-card">
              <div className="profile-card__top">
                <span className="mono">Profile — 01</span>
                <span className="mono">GBM / 2026</span>
              </div>
              <div className="profile-card__scene" aria-hidden="true">
                <span className="profile-card__ring profile-card__ring--a" />
                <span className="profile-card__ring profile-card__ring--b" />
                <span className="profile-card__orb" />
                <span className="profile-card__cross profile-card__cross--a">+</span>
                <span className="profile-card__cross profile-card__cross--b">+</span>
              </div>
              <div className="profile-card__foot">
                <p className="profile-card__script" aria-hidden="true">
                  Ganesh
                </p>
                <div className="profile-card__caption">
                  <p className="profile-card__name">Ganesh BM</p>
                  <p className="profile-card__role">
                    Creative AI/ML Engineer
                    <br />
                    AI Agent Developer
                  </p>
                </div>
              </div>
            </div>

            <dl className="about__facts">
              <div>
                <dt className="mono">Based in</dt>
                <dd>{IDENTITY.location} · {IDENTITY.timezone}</dd>
              </div>
              <div>
                <dt className="mono">Latest role</dt>
                <dd>AI Automation &amp; SQL Developer · Mindful Automation (MiAu)</dd>
              </div>
              <div>
                <dt className="mono">Working across</dt>
                <dd>Applied ML · LLM agents · Python automation · Data &amp; BI</dd>
              </div>
            </dl>
          </aside>

          <div className="about__main">
            <p className="about__statement" data-reveal>
              I turn raw data and repetitive workflows into <em className="serif">intelligent, reliable</em> systems.
            </p>
            {IDENTITY.aboutParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 28)} className="about__para" data-reveal>
                {paragraph}
              </p>
            ))}

            <div className="about__links" data-reveal-group>
              <a href={`mailto:${IDENTITY.email}`} className="chip-link">
                <Mail size={16} />
                {IDENTITY.email}
              </a>
              <a href={IDENTITY.linkedin} className="chip-link" target="_blank" rel="noopener noreferrer">
                <Linkedin size={15} />
                LinkedIn
                <ArrowUpRight size={14} />
              </a>
              <a href={IDENTITY.github} className="chip-link" target="_blank" rel="noopener noreferrer">
                <Github size={15} />
                GitHub
                <ArrowUpRight size={14} />
              </a>
              <a href="#contact" className="chip-link chip-link--solid">
                Start a conversation
                <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
