import { ACHIEVEMENTS, CERTIFICATIONS, EDUCATION } from "../data/profile";
import { Award, Sparkle } from "./Icons";
import SectionHead from "./SectionHead";

export default function Education() {
  return (
    <section id="education" className="section education" aria-labelledby="education-title">
      <div className="container">
        <SectionHead
          id="education-title"
          index="08"
          label="Education"
          title={
            <>
              Strong fundamentals, <em className="serif">formally.</em>
            </>
          }
          lede="Two computer-application degrees from Karnataka institutions — a postgraduate specialisation in advanced computing and an undergraduate foundation in programming and databases."
        />

        <div className="edu-grid" data-reveal-group>
          {EDUCATION.map((item, i) => (
            <article key={item.degree} className="edu-card">
              <div className="edu-card__top mono">
                <span className="edu-card__period">{item.period}</span>
                <span className="edu-card__tag">Degree / {String(i + 1).padStart(2, "0")}</span>
              </div>

              <div className="edu-card__main">
                <div>
                  <h3 className="edu-card__degree">{item.degree}</h3>
                  <p className="edu-card__field">{item.field}</p>
                  <p className="edu-card__institution">{item.institution}</p>
                  <p className="edu-card__loc mono">{item.location}</p>
                </div>
                <div className="edu-card__grade" aria-label={`${item.grade} ${item.gradeLabel}`}>
                  <strong>{item.grade}</strong>
                  <span className="mono">{item.gradeLabel}</span>
                </div>
              </div>

              <p className="edu-card__note">{item.note}</p>
              <span className="edu-card__ghost mono" aria-hidden="true">
                {i === 0 ? "MCA" : "BCA"}
              </span>
            </article>
          ))}
        </div>

        <div className="edu-lists">
          <section className="cred-panel" aria-labelledby="cert-title" data-reveal>
            <div className="cred-panel__head">
              <span className="cred-panel__icon" aria-hidden="true">
                <Award size={20} />
              </span>
              <div>
                <h3 id="cert-title" className="cred-panel__title">
                  Certifications
                </h3>
                <p className="mono cred-panel__kicker">Certified learning</p>
              </div>
            </div>
            <ul className="cred-list">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title} className="cred-item">
                  <span className="cred-item__dot" aria-hidden="true" />
                  <div>
                    <p className="cred-item__title">{cert.title}</p>
                    <p className="cred-item__meta mono">{cert.issuer}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="cred-panel" aria-labelledby="achievements-title" data-reveal>
            <div className="cred-panel__head">
              <span className="cred-panel__icon cred-panel__icon--coral" aria-hidden="true">
                <Sparkle size={20} />
              </span>
              <div>
                <h3 id="achievements-title" className="cred-panel__title">
                  Achievements
                </h3>
                <p className="mono cred-panel__kicker">Recognition &amp; practice</p>
              </div>
            </div>
            <ul className="cred-list">
              {ACHIEVEMENTS.map((achievement) => (
                <li key={achievement} className="cred-item">
                  <span className="cred-item__dot cred-item__dot--coral" aria-hidden="true" />
                  <div>
                    <p className="cred-item__title cred-item__title--body">{achievement}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
