"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { portfolio } from "@/data/portfolio";
import { Roll, Swap } from "./Button";
import { ProjectMock } from "./ProjectMocks";
import { holdScroll } from "./SmoothScroll";

/* Case study sheet, built on the native dialog: focus is trapped, Escape
   closes, focus returns to the card. Left and right arrows change project. */
export function ProjectDialog({ index, onChange }: { index: number | null; onChange: (index: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = index !== null;
  const { projects } = portfolio;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    holdScroll(open, "case", true);
    return () => holdScroll(false, "case");
  }, [open]);

  // Keep the last project rendered while the sheet fades out.
  const [shown, setShown] = useState<number | null>(null);
  if (index !== null && index !== shown) setShown(index);
  const project = shown === null ? null : projects[shown];
  const go = (by: number) => {
    if (index === null) return;
    onChange((index + by + projects.length) % projects.length);
    ref.current?.scrollTo({ top: 0 });
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    else if (event.key === "ArrowLeft") go(-1);
  };

  return (
    <dialog ref={ref} className="case" data-lenis-prevent aria-labelledby="case-title" onClose={() => onChange(null)} onCancel={(event) => { event.preventDefault(); onChange(null); }} onKeyDown={onKey} onClick={(event) => { if (event.target === event.currentTarget) onChange(null); }}>
      {project && (
        <div className="case-sheet">
          <header>
            <p>{project.category}<span>{project.year}</span></p>
            <button type="button" className="round" onClick={() => onChange(null)} aria-label="Close case study"><X aria-hidden="true" /></button>
          </header>
          <div className="case-intro"><h2 id="case-title">{project.title}</h2><p>{project.summary}</p></div>
          <div className="pj-stage" aria-hidden="true"><div className="pj-window is-live"><div className="pj-bar"><i /><i /><i /><span>{project.id}.demo</span><b>Concept preview</b></div><ProjectMock id={project.id} /></div></div>
          <div className="case-columns">
            <section><h3>The problem</h3><p>{project.problem}</p></section>
            <section><h3>The approach</h3><p>{project.solution}</p></section>
          </div>
          <dl className="case-facts">
            <div><dt>Highlights</dt><dd>{project.features.join(", ")}</dd></div>
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            <div><dt>Built with</dt><dd>{project.technologies.join(", ")}</dd></div>
            {portfolio.isDemo && <div><dt>Status</dt><dd>{project.status}</dd></div>}
          </dl>
          <footer>
            <button type="button" className="btn btn-ghost" onClick={() => go(-1)}><Swap icon={ArrowLeft} to="left" /><Roll>Previous</Roll></button>
            <span className="case-links">
              {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live<ArrowUpRight aria-hidden="true" /></a>}
              {project.github && <a href={project.github} target="_blank" rel="noreferrer">Code<ArrowUpRight aria-hidden="true" /></a>}
            </span>
            <button type="button" className="btn btn-ghost" onClick={() => go(1)}><Roll>Next</Roll><Swap icon={ArrowRight} to="right" /></button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
