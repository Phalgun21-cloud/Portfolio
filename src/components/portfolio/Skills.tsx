"use client";

import { ArrowUpRight, Braces, Database, Layers3, Network, Server } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { portfolio } from "@/data/portfolio";
import type { Technology } from "@/types/portfolio";
import { EASE as ease, SectionHeading, useCalm } from "./motion-kit";

type Category = Technology["category"];

// Percent coordinates keep nodes and their connections aligned as the panel
// resizes. Nodes run clockwise in layers: interface → services → AI → data → infra.
const positions: Record<string, [number, number]> = {
  React: [29, 13], "Next.js": [47, 9], TypeScript: [65, 11], "Tailwind CSS": [82, 19],
  "Node.js": [88, 40], Express: [88, 60],
  Python: [81, 80], OpenAI: [63, 90], "Vector Search": [42, 90],
  PostgreSQL: [21, 82], MongoDB: [10, 64], Redis: [10, 46],
  Docker: [11, 28], AWS: [13, 11],
};
// Only relationships that are real in a delivery stack.
const connections: [string, string][] = [
  ["React", "Next.js"], ["Next.js", "TypeScript"], ["TypeScript", "Tailwind CSS"],
  ["Next.js", "Node.js"], ["Node.js", "Express"], ["Node.js", "PostgreSQL"],
  ["Node.js", "MongoDB"], ["Redis", "Node.js"], ["Python", "OpenAI"],
  ["OpenAI", "Vector Search"], ["Vector Search", "PostgreSQL"], ["Docker", "AWS"],
];
const categories: { id: Category; label: string; layer: string }[] = [
  { id: "frontend", label: "Frontend", layer: "Interface" }, { id: "backend", label: "Backend", layer: "Services" },
  { id: "data", label: "Data", layer: "Data" }, { id: "cloud", label: "Cloud", layer: "Infra" }, { id: "ai", label: "AI", layer: "AI" },
];
const categoryIcons = { frontend: Layers3, backend: Server, data: Database, cloud: Braces, ai: Network };
// Layer annotations sit inside the ring, beside the nodes they describe.
const layerLabels: { id: Category; x: number; y: number }[] = [
  { id: "frontend", x: 55, y: 24 }, { id: "backend", x: 77, y: 50 }, { id: "ai", x: 60, y: 77 },
  { id: "data", x: 27, y: 68 }, { id: "cloud", x: 24, y: 36 },
];

// Arcs bow gently toward the core so the system reads as one structure.
const arc = (from: string, to: string) => {
  const [x1, y1] = positions[from];
  const [x2, y2] = positions[to];
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `M ${x1} ${y1} Q ${mx + (50 - mx) * .35} ${my + (50 - my) * .35} ${x2} ${y2}`;
};
const partnersOf = (name: string) => connections.filter((pair) => pair.includes(name)).map(([a, b]) => (a === name ? b : a));

export function Skills() {
  const technologies = portfolio.technologies;
  const [active, setActive] = useState<Technology>(technologies[0]);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const section = useRef<HTMLElement>(null);
  const reduceMotion = useCalm();
  const partners = partnersOf(active.name);
  const related = new Set(partners);
  const activeCategory = categories.find((category) => category.id === active.category)!;
  const ActiveIcon = categoryIcons[active.category];
  const activeIndex = technologies.indexOf(active);

  // Annotations drift a few pixels while the section scrolls; the system stays put.
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const annotationY = useTransform(scrollYProgress, [0, 1], [10, -10]);

  const nodeState = (tech: Technology) => active.name === tech.name ? "active"
    : tech.category === active.category || related.has(tech.name) ? "is-related" : "is-muted";

  const select = (tech: Technology | undefined) => { if (tech) setActive(tech); };
  const byName = (name: string) => technologies.find((tech) => tech.name === name);

  const navigateNodes = (event: KeyboardEvent<HTMLButtonElement>, index: number, surface: string) => {
    const count = technologies.length;
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % count;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    const tech = technologies[next];
    setActive(tech);
    buttons.current[`${surface}-${tech.name}`]?.focus({ preventScroll: surface === "orbit" });
  };

  // Cursor light inside the system panel (fine pointers only; CSS gates it).
  const trackLight = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--cx", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--cy", `${event.clientY - bounds.top}px`);
  };

  const renderNode = (tech: Technology, surface: "orbit" | "mobile", index: number) => {
    const Icon = categoryIcons[tech.category];
    const [left, top] = positions[tech.name];
    const shared = {
      ref: (element: HTMLButtonElement | null) => { buttons.current[`${surface}-${tech.name}`] = element; },
      type: "button" as const,
      className: `${surface === "orbit" ? "tech-node" : "tech-chip"} ${nodeState(tech)}`,
      onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => { if (event.pointerType === "mouse") setActive(tech); },
      onFocus: () => setActive(tech),
      onClick: () => setActive(tech),
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => navigateNodes(event, technologies.indexOf(tech), surface),
      tabIndex: active.name === tech.name ? 0 : -1,
      "aria-pressed": active.name === tech.name,
      "aria-controls": "technology-detail",
    };
    const content = <><Icon aria-hidden="true" /><span>{tech.name}</span></>;
    if (surface === "mobile") return <button key={tech.name} {...shared}>{content}</button>;
    return (
      <motion.button
        key={tech.name}
        {...shared}
        style={{ left: `${left}%`, top: `${top}%`, x: "-50%", y: "-50%" }}
        variants={{ hidden: { opacity: 0, scale: .86 }, shown: { opacity: 1, scale: 1, transition: { delay: .25 + index * .035, duration: .45, ease } } }}
      >
        {content}
      </motion.button>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="sec ecosystem-section stack-v2" id="skills" aria-labelledby="stack-heading" ref={section}>
        <span id="stack" className="anchor-offset" />
        <div className="container">
          <SectionHeading id="stack-heading" index="2" kicker="Engineering system" note="click a node to see how it fits" lines={["From interface", "to infrastructure."]} lead="A focused set of tools for complete product delivery — chosen to work together." />

          <div className="glass ecosystem-panel" data-flow="rise">
            <motion.div
              className="ecosystem-canvas"
              role="group"
              aria-label="Engineering technologies"
              aria-describedby="stack-keyboard-hint"
              onPointerMove={trackLight}
              initial={reduceMotion ? "shown" : "hidden"}
              whileInView="shown"
              viewport={{ once: true, margin: "-120px" }}
            >
              <div className="system-caption" aria-hidden="true">
                <span>STACK / {technologies.length}</span>
                <span>{categories.length} LAYERS <b>·</b> <i />CONNECTED</span>
              </div>
              <div className="orbit-ring ring-one" aria-hidden="true" />
              <div className="orbit-ring ring-two" aria-hidden="true" />
              <div className="orbit-ring ring-three" aria-hidden="true" />

              <svg className="stack-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {connections.map(([from, to]) => {
                  const selected = from === active.name || to === active.name;
                  return <path key={`${from}-${to}`} d={arc(from, to)} className={selected ? "is-connected" : ""} vectorEffect="non-scaling-stroke" />;
                })}
                {/* One or two light pulses travel the selected node's links. */}
                {!reduceMotion && connections.filter((pair) => pair.includes(active.name)).slice(0, 2).map(([from, to], index) => (
                  <path key={`pulse-${active.name}-${from}-${to}`} d={arc(from, to)} className="stack-pulse" style={{ animationDelay: `${index * 1.1}s` }} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>

              <motion.div className="stack-layers" aria-hidden="true" style={reduceMotion ? undefined : { y: annotationY }}>
                {layerLabels.map(({ id, x, y }) => (
                  <span key={id} className={id === active.category ? "is-active" : ""} style={{ left: `${x}%`, top: `${y}%` }}>{categories.find((category) => category.id === id)!.layer}</span>
                ))}
              </motion.div>

              <div className="ecosystem-core">
                <Network aria-hidden="true" />
                <span>ENGINEERING</span>
                <strong>STACK</strong>
                <em className="core-status" aria-hidden="true"><i />{technologies.length} MODULES</em>
              </div>

              {technologies.map((tech, index) => renderNode(tech, "orbit", index))}
              <p className="system-hint" aria-hidden="true"><span>Select a node to trace its connections</span><span>↑ ↓ ← →</span></p>
            </motion.div>

            <div className="mobile-stack-groups" role="group" aria-label="Engineering technologies" aria-describedby="stack-keyboard-hint">
              {categories.map((category) => (
                <div key={category.id} className={category.id === active.category ? "is-active" : ""}>
                  <span><b>{category.layer}</b>{category.label !== category.layer && category.label}</span>
                  <div>{technologies.filter((tech) => tech.category === category.id).map((tech) => renderNode(tech, "mobile", 0))}</div>
                </div>
              ))}
            </div>

            <aside className="tech-readout" id="technology-detail" aria-label="Selected technology">
              <div className="readout-topline"><span>SELECTED TECHNOLOGY</span><span>{String(activeIndex + 1).padStart(2, "0")} / {technologies.length}</span></div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  className="readout-content"
                  key={active.name}
                  initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={{ duration: .22, ease }}
                >
                  <div className="tech-detail-icon"><ActiveIcon aria-hidden="true" /><span>{activeCategory.label}</span><small>{activeCategory.layer} layer</small></div>
                  <h3>{active.name}</h3>
                  <p className="tech-description">{active.description}</p>
                  <div className="tech-uses">
                    <h4>Used for</h4>
                    <ul>{active.usedFor.map((use) => <li key={use}><ArrowUpRight aria-hidden="true" />{use}</li>)}</ul>
                  </div>
                  {partners.length > 0 && (
                    <div className="tech-links">
                      <h4>Works with</h4>
                      <div>{partners.map((name) => <button key={name} type="button" onClick={() => select(byName(name))}>{name}</button>)}</div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="stack-category-controls">
                <span>Explore by category</span>
                <div className="stack-categories" role="group" aria-label="Technology categories">
                  {categories.map((category) => {
                    const Icon = categoryIcons[category.id];
                    return (
                      <button key={category.id} type="button" aria-pressed={active.category === category.id} onClick={() => {
                        if (active.category !== category.id) select(technologies.find((tech) => tech.category === category.id));
                      }}>
                        {active.category === category.id && <motion.span layoutId="stack-category-pill" className="stack-category-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                        <Icon aria-hidden="true" /><span>{category.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
            <p className="sr-only" id="stack-keyboard-hint">Use arrow keys to explore technologies, Home for the first, or End for the last. Tab moves to the category controls.</p>
            <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {active.name}: {active.description} Used for {active.usedFor.join(", ")}.
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
