import { useState } from "react";
import { SKILL_GROUPS } from "../data/profile";
import { pad2 } from "../lib/format";
import { Plus } from "./Icons";
import SectionHead from "./SectionHead";

export default function Skills() {
  const [open, setOpen] = useState(0);

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead
          id="skills-title"
          index="02"
          label="Technical Skills"
          title={
            <>
              A full-stack AI toolkit — from <em className="serif">raw data</em> to deployed systems.
            </>
          }
          lede="Nine disciplines I work across, drawn from my résumé and hands-on project work. Open a row to see the tools behind it."
        />

        <div className="skills__list" data-reveal-group>
          {SKILL_GROUPS.map((group, i) => {
            const isOpen = open === i;
            return (
              <div key={group.id} className={`skill-row${isOpen ? " is-open" : ""}`}>
                <h3 className="skill-row__heading">
                  <button
                    type="button"
                    className="skill-row__trigger"
                    id={`skill-trigger-${group.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`skill-panel-${group.id}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="skill-row__idx mono">{pad2(i + 1)}</span>
                    <span className="skill-row__title">{group.title}</span>
                    <span className="skill-row__count mono">{pad2(group.tags.length)} tools</span>
                    <span className="skill-row__icon" aria-hidden="true">
                      <Plus size={22} />
                    </span>
                  </button>
                </h3>
                <div
                  id={`skill-panel-${group.id}`}
                  role="region"
                  aria-labelledby={`skill-trigger-${group.id}`}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className="skill-row__panel"
                >
                  <div className="skill-row__panel-inner">
                    <p className="skill-row__summary">{group.summary}</p>
                    <ul className="chip-list" aria-label={`${group.title} tools`}>
                      {group.tags.map((tag) => (
                        <li key={tag} className="chip">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
