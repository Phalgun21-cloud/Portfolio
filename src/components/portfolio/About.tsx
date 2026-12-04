"use client";

import { MotionConfig, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { Download } from "lucide-react";
import { useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";
import { SectionHeading, trackLight, useCalm } from "./motion-kit";
import { Roll, Swap } from "./Button";
import { Rosette } from "./Rosette";

/* Profile: a portrait card on the left that also says what I work with; on the
   right the story and how I work, each on its own glass.
   The method's line fills as it scrolls through the screen. */
export function About() {
  const { about, profile } = portfolio;
  const [studies, ...notes] = about.profile;
  const reduce = useCalm();
  const method = useRef<HTMLDivElement>(null);
  const last = about.workflow.length - 1;
  const [step, setStep] = useState(-1);
  const { scrollYProgress } = useScroll({ target: method, offset: ["start 86%", "end 52%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: .001 });
  useMotionValueEvent(progress, "change", (v) => setStep(Math.min(last, Math.floor(v * last + .08))));
  const lit = reduce ? last : step;

  return (
    <MotionConfig reducedMotion="user">
      <section className="sec about" id="about" aria-labelledby="about-heading">
        <div className="container">
          <SectionHeading id="about-heading" index="1" kicker="Profile" note="the short version, promise" lines={about.headline} lead={about.lead} />
          <div className="pf">
            <article className="glass plate" data-flow="left" onPointerMove={trackLight}>
              <div className="plate-mark" aria-hidden="true"><Rosette petals={24} rx={94} ry={30} /><span>{profile.initials}</span></div>
              <h3>{profile.name}</h3>
              <p>{studies.value}</p>
              <dl>
                <div><dt>Year</dt><dd>{studies.note}</dd></div>
                <div><dt>Based in</dt><dd>{profile.location}</dd></div>
              </dl>
              <dl className="pf-facts">
                {notes.map((note, i) => (
                  <div key={note.label}><dt><span>{String(i + 1).padStart(2, "0")}</span>{note.label}</dt><dd>{note.value}</dd></div>
                ))}
              </dl>
              {profile.resumeUrl && (
                <a className="btn btn-ghost pf-cv" href={profile.resumeUrl} download data-magnetic><Roll>Download CV</Roll><Swap icon={Download} to="down" /></a>
              )}
            </article>

            <div className="glass pf-story" data-flow="right" onPointerMove={trackLight}>
              <p className="pf-lead">{about.bio[0]}</p>
              <div className="pf-cols">{about.bio.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            </div>

            <div className="glass method" ref={method} data-flow="rise">
              <span className="method-track" aria-hidden="true"><motion.i style={{ scaleX: reduce ? 1 : progress }} /></span>
              <ol aria-label="How I work">
                {about.workflow.map((item, i) => (
                  <li key={item.label} className={i <= lit ? "is-lit" : ""}>
                    <span className="method-node" aria-hidden="true" />
                    <h3>{item.label}</h3><p>{item.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
