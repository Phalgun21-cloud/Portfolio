"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { MotionConfig, motion, useInView, useMotionValue, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { portfolio } from "@/data/portfolio";
import type { Project } from "@/types/portfolio";
import { Roll, Swap } from "./Button";
import { SectionHeading, trackLight, useCalm } from "./motion-kit";
import { ProjectDialog } from "./ProjectDialog";
import { ProjectMock } from "./ProjectMocks";
import { goTo } from "./SmoothScroll";

/* Selected work: glass cards that alternate sides. Each concept screen tips
   up into place as it scrolls in, then leans gently toward the cursor. */

const leanSpring = { stiffness: 140, damping: 20, mass: .6 };

function Card({ project, index, onActive, onOpen }: { project: Project; index: number; onActive: (i: number) => void; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useCalm();
  const px = useMotionValue(0), py = useMotionValue(0);
  const rotateY = useSpring(px, leanSpring), rotateX = useSpring(py, leanSpring);

  const move = (event: PointerEvent<HTMLElement>) => {
    trackLight(event);
    if (event.pointerType !== "mouse" || reduce) return;
    const b = event.currentTarget.getBoundingClientRect();
    px.set(((event.clientX - b.left) / b.width - .5) * 6);
    py.set(-((event.clientY - b.top) / b.height - .5) * 5);
  };

  const live = useInView(ref, { once: true, margin: "0px 0px -14% 0px" });
  const current = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (current) onActive(index); }, [current, index, onActive]);

  return (
    <article
      id={`project-${project.id}`}
      ref={ref}
      data-flow={index % 2 ? "right" : "left"}
      className={`glass pj-card ${index % 2 ? "is-flipped" : ""} ${current ? "is-current" : ""}`}
      onPointerMove={move}
      onPointerLeave={() => { px.set(0); py.set(0); }}
    >
      <div className="pj-stage" aria-hidden="true">
        <div className="pj-tilt">
          <motion.div className={`pj-window ${live ? "is-live" : ""}`} style={reduce ? undefined : { rotateX, rotateY }}>
            <div className="pj-bar"><i /><i /><i /><span>{project.id}.demo</span><b>Concept preview</b></div>
            <ProjectMock id={project.id} />
          </motion.div>
        </div>
      </div>
      <div className="pj-copy">
        <p className="pj-top"><span>{project.number}</span>{project.category}<em>{project.year}</em></p>
        <h3><button type="button" className="pj-open" onClick={onOpen} aria-haspopup="dialog">{project.title}</button></h3>
        <p className="pj-lead">{project.summary}</p>
        <ul className="pj-features">{project.features.slice(0, 3).map((f) => <li key={f}><Check aria-hidden="true" />{f}</li>)}</ul>
        <p className="pj-role"><span>Role</span>{project.role}</p>
        <div className="pj-tags">{project.technologies.slice(0, 5).map((t) => <span key={t}>{t}</span>)}</div>
        <div className="pj-links">
          <p className="pj-more" aria-hidden="true"><Roll>Read the case study</Roll><Swap icon={ArrowUpRight} /></p>
          {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live <ArrowUpRight aria-hidden="true" /></a>}
          {project.github && <a href={project.github} target="_blank" rel="noreferrer">Code <ArrowUpRight aria-hidden="true" /></a>}
          {portfolio.isDemo && <small>Demo concept</small>}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 55%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: .001 });

  return (
    <MotionConfig reducedMotion="user">
      <section className="sec pj" id="projects" aria-labelledby="projects-heading">
        <div className="container wide">
          <SectionHeading id="projects-heading" index="3" kicker="Selected work" note="each one opens into the full story" lines={["Products with", "a clear purpose."]} lead="Five concept projects across AI, commerce, analytics, and developer tools." />
          <div className="pj-layout">
            <nav className="glass pj-rail" aria-label="Project index">
              <span className="pj-track" aria-hidden="true"><motion.i style={{ scaleY: fill }} /></span>
              {portfolio.projects.map((p, i) => (
                <button key={p.id} type="button" onClick={() => goTo(`project-${p.id}`)} className={active === i ? "is-active" : ""} aria-current={active === i ? "true" : undefined}>
                  {active === i && <motion.span layoutId="pj-pill" className="pj-pill" transition={{ type: "spring", duration: .5, bounce: .12 }} />}
                  <b>{p.number}</b><span>{p.title}</span>
                </button>
              ))}
            </nav>
            <div className="pj-list" ref={list}>
              {portfolio.projects.map((p, i) => <Card key={p.id} project={p} index={i} onActive={setActive} onOpen={() => setOpen(i)} />)}
            </div>
          </div>
        </div>
      </section>
      <ProjectDialog index={open} onChange={setOpen} />
    </MotionConfig>
  );
}
