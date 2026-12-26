import { JOBS } from "../data/profile";
import { MapPin } from "./Icons";
import SectionHead from "./SectionHead";

export default function Experience() {
  return (
    <section id="experience" className="section experience" aria-labelledby="experience-title">
      <div className="container">
        <SectionHead
          id="experience-title"
          index="05"
          label="Work Experience"
          title={
            <>
              Three teams. One throughline: making AI <em className="serif">useful.</em>
            </>
          }
          lede="From data science internships to building automation and SQL solutions in production — every role has been about turning data and AI into something a team can depend on."
        />

        <ol className="jobs">
          {JOBS.map((job, i) => (
            <li key={job.company} className="job" data-reveal>
              <div className="job__meta">
                <span className="job__index mono">({String(i + 1).padStart(2, "0")})</span>
                <span className="job__period mono">
                  {i === 0 ? <span className="job__live" aria-hidden="true" /> : null}
                  {job.period}
                </span>
                <span className="job__location mono">
                  <MapPin size={14} />
                  {job.location}
                </span>
                <span className="job__company-mark" aria-hidden="true">
                  {job.company
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .replace(/[^A-Za-z]/g, "")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              </div>

              <div className="job__main">
                <h3 className="job__role">{job.role}</h3>
                <p className="job__company">
                  {job.company}
                </p>
                <p className="job__summary">{job.summary}</p>

                <ul className="job__bullets">
                  {job.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>

                <ul className="chip-list job__tags" aria-label={`${job.role} skills`}>
                  {job.tags.map((tag) => (
                    <li key={tag} className="chip mono">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
