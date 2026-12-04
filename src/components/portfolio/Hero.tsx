"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { portfolio } from "@/data/portfolio";
import { Roll, Swap } from "./Button";
import { Sculpture } from "./Sculpture";
import { WaterWord } from "./WaterWord";

const order = (i: number) => ({ "--d": i }) as CSSProperties;

/* Hero: the headline and the sculpture tell the same story in step. Each time
   the light changes shape, a new word rises out of the waterline beneath it. The
   active step's progress line is the clock: when it finishes, the next shape
   begins. */

/* Short words are set larger, so every word fills the column. */
const scale = (word: string) => Math.min(1.56, Math.max(1, 7.8 / word.length));
const fit = (word: string) => ({ "--fit": scale(word) }) as CSSProperties;

export function Hero() {
  const { profile, hero } = portfolio;
  const section = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    if (!section.current) return;
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: .3 });
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  const [first, second, third] = hero.stages.map((s) => `${s.verb} ${s.word}`);
  const words = hero.stages.map((s, i) => (
    <span key={s.word} className={`hero-word ${i === stage ? "is-on" : ""}`} style={fit(s.word)}>
      {Array.from(s.word, (letter, k) => <i key={k} style={order(k)}>{letter}</i>)}
    </span>
  ));
  return (
    <section className="hero" id="home" aria-label="Introduction" ref={section}>
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="sr-only">{profile.name}, {hero.role}</p>
          <h1 className="hero-title" style={fit(hero.stages[stage].word)} aria-label={`I ${first}, ${second} and ${third}.`}>
            <span className="hero-verb" aria-hidden="true">
              <span>I</span>
              <span className="hero-verbs">{hero.stages.map((s, i) => <em key={s.verb} className={i === stage ? "is-on" : ""}>{s.verb}</em>)}</span>
            </span>
            <span className="hero-noun" aria-hidden="true">{words}</span>
            <span className="hero-water" aria-hidden="true">
              <i key={stage} className="hero-ripple" />
              <span className="hero-noun">{words}</span>
              <WaterWord words={hero.stages.map((s) => s.word)} scales={hero.stages.map((s) => scale(s.word))} stage={stage} />
            </span>
          </h1>
          <p className="hero-desc hero-rise" style={order(5)}><strong>{hero.description[0]}</strong> {hero.description[1]}</p>
          <div className="hero-actions hero-rise" style={order(6)}>
            <a className="btn btn-primary" data-magnetic href={hero.primary.href}><Roll>{hero.primary.label}</Roll><Swap icon={ArrowDown} to="down" /></a>
            <a className="btn btn-ghost" data-magnetic href={hero.secondary.href}><Roll>{hero.secondary.label}</Roll><Swap icon={ArrowUpRight} /></a>
          </div>
        </div>

        <div className="hero-side">
        <div className="hero-art" aria-hidden="true"><Sculpture stage={stage} /></div>
        <div className={`glass hero-stages hero-rise ${seen ? "" : "is-held"}`} style={order(7)} role="group" aria-label="Sculpture stages">
          {hero.stages.map((s, i) => (
            <button key={s.word} type="button" aria-pressed={i === stage} onClick={() => setStage(i)}>
              <span className="hero-bar" aria-hidden="true">{i === stage && <i onAnimationEnd={() => setStage((stage + 1) % hero.stages.length)} />}</span>
              <b>{s.name}</b><span>{s.note}</span>
            </button>
          ))}
        </div>
        <span className="mnote hero-note" aria-hidden="true">
          <svg className="mnote-arrow" viewBox="0 0 72 48" fill="none"><path pathLength={1} d="M64 43C46 44 22 38 12 8" /><path pathLength={1} d="M4 17.5 12 6.5 21.5 15" /></svg>
          <span className="mnote-text">tap a step to skip ahead</span>
        </span>
        </div>
      </div>
    </section>
  );
}
