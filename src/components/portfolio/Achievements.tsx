"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, Sparkles, Trophy } from "lucide-react";
import { MotionConfig, motion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";
import { SectionHeading, trackLight } from "./motion-kit";

const symbols = [Trophy, BadgeCheck, Sparkles, Award, BadgeCheck];

export function Achievements() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, start: 0, scroll: 0 });
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);

  const total = portfolio.achievements.length;
  const fill = useSpring(1 / total, { stiffness: 180, damping: 28 });
  useEffect(() => { fill.set((active + 1) / total); }, [active, total, fill]);

  const go = (index: number) => {
    const next = Math.max(0, Math.min(portfolio.achievements.length - 1, index));
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const card = el?.children[next] as HTMLElement | undefined;
    if (el && first && card) {
      el.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      setActive(next);
    }
  };

  const sync = () => {
    const el = track.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const start = cards[0].offsetLeft;
    let nearest = 0;
    let distance = Infinity;
    cards.forEach((card, index) => {
      const value = Math.abs(card.offsetLeft - start - el.scrollLeft);
      if (value < distance) { distance = value; nearest = index; }
    });
    setActive(nearest);
  };

  return (
    <MotionConfig reducedMotion="user">
    <section className="sec ac" id="achievements" aria-labelledby="achievements-heading">
      <div className="container">
        <SectionHeading id="achievements-heading" index="6" kicker="Recognition" note="small wins add up" lines={["Learning. Building.", "Progressing."]} lead="Selected awards, certifications, and community recognition." />
        <div className="ac-controls" data-flow="up">
          <span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(portfolio.achievements.length).padStart(2, "0")}</span>
          <div className="ac-progress" aria-hidden="true"><motion.i style={{ scaleX: fill }} /></div>
          <div>
            <button onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous achievement"><ArrowLeft /></button>
            <button onClick={() => go(active + 1)} disabled={active === portfolio.achievements.length - 1} aria-label="Next achievement"><ArrowRight /></button>
          </div>
        </div>
        <div data-flow="right" className={`ac-track ${dragging ? "is-dragging" : ""}`} ref={track} onScroll={sync} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Achievement gallery"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); go(active + (event.key === "ArrowRight" ? 1 : -1)); }
            if (event.key === "Home") { event.preventDefault(); go(0); }
            if (event.key === "End") { event.preventDefault(); go(portfolio.achievements.length - 1); }
          }}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" || (event.target as HTMLElement).closest("a")) return;
            drag.current = { down: true, start: event.clientX, scroll: event.currentTarget.scrollLeft };
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => { if (drag.current.down) event.currentTarget.scrollLeft = drag.current.scroll - (event.clientX - drag.current.start); }}
          onPointerUp={(event) => {
            drag.current.down = false;
            setDragging(false);
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { drag.current.down = false; setDragging(false); }}
        >
          {portfolio.achievements.map((item, index) => {
            const Icon = symbols[index % symbols.length];
            return <article className={`glass ac-slide ${index === active ? "is-current" : ""}`} key={item.id} aria-label={`${index + 1} of ${total}: ${item.title}`} onPointerMove={trackLight}>
              <div className="ac-plaque" aria-hidden="true">
                <svg viewBox="0 0 200 200">{Array.from({ length: 18 }, (_, k) => <ellipse key={k} cx="100" cy="100" rx="92" ry="34" transform={`rotate(${k * 10} 100 100)`} />)}</svg>
                <span className="ac-medal"><Icon /></span>
                <div><small>{item.issuer}</small><b>{item.date}</b></div>
              </div>
              <div className="ac-copy">
                <span>{item.category}</span><h3>{item.title}</h3><p>{item.description}</p>
                {item.url ? <a href={item.url} target="_blank" rel="noreferrer">View credential <ArrowUpRight /></a> : <small>Illustrative credential</small>}
              </div>
            </article>;
          })}
        </div>
      </div>
    </section>
    </MotionConfig>
  );
}
