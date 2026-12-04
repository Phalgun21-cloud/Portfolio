"use client";

import { Plus } from "lucide-react";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { portfolio } from "@/data/portfolio";
import { SectionHeading, trackLight } from "./motion-kit";

/* The current year, read on the client only, so the page renders the same on
   the server and in the browser. */
const noop = () => () => {};
const useYear = () => useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);

/* Experience as one quiet timeline: a fine rail, a node per role, and the open
   role showing what it involved. Education as a single line of years with
   each qualification under its own stretch, lit up to today. */
export function ProfessionalStory() {
  const [open, setOpen] = useState<number | null>(0);
  const year = useYear();

  const schooling = portfolio.education
    .map((item) => {
      const [from, to] = item.period.split("—").map((s) => parseInt(s, 10));
      return { ...item, from, to };
    })
    .sort((a, b) => a.from - b.from);
  const start = schooling[0].from, end = schooling[schooling.length - 1].to;
  const reached = year === null ? 0 : Math.max(0, Math.min(1, (year - start + .5) / (end - start)));

  return <>
    <section className="sec experience" id="experience" aria-labelledby="experience-heading">
      <div className="container">
        <SectionHeading id="experience-heading" index="4" kicker="Experience" note="still adding to this one" lines={["Learning", "in practice."]} lead="Hackathons, independent projects and community: where most of the learning happens." />
        <ol className="glass xp" data-flow="up" onPointerMove={trackLight}>
          {portfolio.experience.map((role, i) => (
            <li key={role.organization} className={`xp-item ${open === i ? "is-open" : ""}`}>
              <h3 className="xp-head">
                <button type="button" id={`role-${i}`} aria-expanded={open === i} aria-controls={`role-panel-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  <span className="xp-when">{role.period}</span>
                  <span className="xp-node" aria-hidden="true" />
                  <span className="xp-title">{role.title}<small>{role.organization} · {role.location}</small></span>
                  <span className="xp-summary">{role.summary}</span>
                  <Plus className="xp-toggle" aria-hidden="true" />
                </button>
              </h3>
              <div className="xp-panel" id={`role-panel-${i}`} role="region" aria-labelledby={`role-${i}`} inert={open !== i}>
                <div>
                  <ul>{role.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                  {role.technologies && <p className="xp-tools">{role.technologies.map((t) => <span key={t}>{t}</span>)}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="sec education" id="education" aria-labelledby="education-heading">
      <div className="container">
        <SectionHeading id="education-heading" index="5" kicker="Education" note="chapter one, still being written" lines={["Where it", "begins."]} />
        <div className="glass edu" data-flow="up" onPointerMove={trackLight} style={{ gridTemplateColumns: schooling.map((s) => `${s.to - s.from}fr`).join(" ") }}>
          <div className="edu-line" aria-hidden="true"><i style={{ transform: `scaleX(${reached})`, "--undo": reached ? 1 / reached : 1 } as CSSProperties} /></div>
          {schooling.map((item, i) => {
            const now = year !== null && year >= item.from && year < item.to;
            return (
              <article key={item.organization} className={`edu-stage ${now ? "is-now" : ""}`}>
                <p className="edu-years">
                  <span className="edu-dot" aria-hidden="true" />
                  <span>{item.from}</span><span className="sr-only"> to </span>
                  {i === schooling.length - 1 && <span className="edu-end">{item.to}<span className="edu-dot" aria-hidden="true" /></span>}
                  {now && <em>Now</em>}
                </p>
                <h3>{item.title}</h3>
                <p className="edu-place">{item.organization}, {item.location}</p>
                <p className="edu-note">{item.highlights[0]}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  </>;
}
