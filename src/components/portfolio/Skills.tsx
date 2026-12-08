"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { portfolio } from "@/data/portfolio";
import type { Technology } from "@/types/portfolio";
import { EASE as ease, SectionHeading, useCalm } from "./motion-kit";

/* The Periodic Table of my stack. Every technology is an element, placed like
   the real table: intelligence down the left block, interface and data on the
   right, services and tooling along the bottom. The detail card lives in the
   table's notch. Point at an element (or let the table wander on its own while
   it's on screen) to read it; the legend filters by family. */

type Category = Technology["category"];
const families: { id: Category; name: string; code: string }[] = [
  { id: "frontend", name: "Interface", code: "FE" },
  { id: "backend", name: "Services", code: "BE" },
  { id: "data", name: "Data", code: "DB" },
  { id: "ai", name: "Intelligence", code: "AI" },
  { id: "cloud", name: "Tooling", code: "OP" },
];

// Where each family sits on the 10 × 4 grid, in data order: [column, row].
const blocks: Record<Category, [number, number][]> = {
  ai: [[1, 1], [1, 2], [2, 2], [1, 3], [2, 3], [1, 4], [2, 4]],
  frontend: [[10, 1], [7, 2], [8, 2], [9, 2], [10, 2]],
  data: [[7, 3], [8, 3], [9, 3], [10, 3], [8, 4]],
  backend: [[3, 4], [4, 4], [5, 4], [6, 4], [7, 4]],
  cloud: [[9, 4], [10, 4]],
};

const symbols: Record<string, string> = {
  React: "Re", "Next.js": "Nx", TypeScript: "Ts", "Tailwind CSS": "Tw", "Three.js": "Tj",
  "Node.js": "Nd", Express: "Ex", Python: "Py", FastAPI: "Fa", NextAuth: "Na",
  PostgreSQL: "Pg", MySQL: "My", MongoDB: "Mg", Prisma: "Pr", Supabase: "Sb",
  Docker: "Dk", Git: "Gt",
  OpenAI: "Oa", Gemini: "Gm", Groq: "Gq", PyTorch: "To", YOLO: "Yo", OpenCV: "Cv", "scikit-learn": "Sk",
  Vite: "Vi", "Framer Motion": "Fm", Recharts: "Rc", Zod: "Zd", JWT: "Jw", "Vercel AI SDK": "Vs", Vitest: "Vt", Pytest: "Pt",
};
const symbolOf = (name: string) => symbols[name] ?? name.slice(0, 2);

type Element = Technology & { col: number; row: number; n: number; sym: string };

function layout(technologies: Technology[]): Element[] {
  const used: Record<string, number> = {};
  const placed = technologies.map((t) => {
    const i = (used[t.category] = (used[t.category] ?? -1) + 1);
    const [col, row] = blocks[t.category][i] ?? [1, 5];
    return { ...t, col, row, sym: symbolOf(t.name), n: 0 };
  });
  // Atomic numbers read like the real table: row by row, left to right.
  [...placed].sort((a, b) => a.row - b.row || a.col - b.col).forEach((el, i) => { el.n = i + 1; });
  return placed;
}

const WANDER = 3200; // ms between elements while the table plays on its own

export function Skills() {
  const { technologies, blueprints, toolkit } = portfolio;
  const [elements] = useState(() => layout(technologies));
  const byNumber = [...elements].sort((a, b) => a.n - b.n);
  const calm = useCalm();
  const [seen, setSeen] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [touched, setTouched] = useState(false);
  const [wander, setWander] = useState(0);
  const [peek, setPeek] = useState<Element | null>(null);
  const [pin, setPin] = useState<Element | null>(null);
  const [family, setFamily] = useState<Category | null>(null);
  const section = useRef<HTMLElement>(null);
  const table = useRef<HTMLDivElement>(null);

  const active = peek ?? pin ?? byNumber[wander];
  const foundIn = blueprints.filter((b) => b.stack.includes(active.name));
  const fam = families.find((f) => f.id === active.category)!;

  useEffect(() => {
    if (!section.current) return;
    const io = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (e.isIntersecting) setArrived(true); }, { threshold: .3 });
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  // Wander through the elements until the visitor takes over.
  useEffect(() => {
    if (!seen || calm || touched) return;
    const id = window.setInterval(() => setWander((w) => (w + 1) % byNumber.length), WANDER);
    return () => window.clearInterval(id);
  }, [seen, calm, touched, byNumber.length]);

  // Each tile's offset in the table, so one spotlight can sweep across all of
  // their edges. Written straight to style: no re-render on resize.
  useLayoutEffect(() => {
    const host = table.current;
    if (!host) return;
    const place = () => host.querySelectorAll<HTMLElement>(".pt-el").forEach((el) => {
      el.style.setProperty("--x", `${el.offsetLeft}px`);
      el.style.setProperty("--y", `${el.offsetTop}px`);
    });
    place();
    const ro = new ResizeObserver(place);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  const frame = useRef(0);
  const spotlight = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const host = e.currentTarget;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = host.getBoundingClientRect();
      host.style.setProperty("--mx", `${clientX - r.left}px`);
      host.style.setProperty("--my", `${clientY - r.top}px`);
    });
  };

  const take = () => { if (!touched) setTouched(true); };

  return (
    <MotionConfig reducedMotion="user">
      <section className="sec sx" id="skills" aria-labelledby="stack-heading" ref={section}>
        <span id="stack" className="anchor-offset" />
        <div className="container">
          <SectionHeading id="stack-heading" index="2" kicker="Engineering system" note="every element, one table" lines={["From interface", "to infrastructure."]} lead="Everything I build with, arranged as a periodic table. Point at an element to see what I use it for." />

          <div className="glass sx-panel pt" data-flow="rise">
            <div
              ref={table}
              className={`pt-table ${arrived ? "is-seen" : ""} ${family ? "is-filtered" : ""}`}
              onPointerMove={spotlight}
              onPointerLeave={(e) => { e.currentTarget.style.removeProperty("--mx"); setPeek(null); }}
            >
              {elements.map((el) => (
                <button
                  key={el.name}
                  type="button"
                  className={`pt-el pt-${el.category} ${active.name === el.name ? "is-active" : ""} ${family && family !== el.category ? "is-dim" : ""}`}
                  style={{ "--c": el.col, "--r": el.row, "--i": el.n } as CSSProperties}
                  aria-pressed={pin?.name === el.name}
                  aria-describedby="pt-card"
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") { take(); setPeek(el); } }}
                  onFocus={() => { take(); setPeek(el); }}
                  onBlur={() => setPeek(null)}
                  onClick={() => { take(); setPin(pin?.name === el.name ? null : el); }}
                >
                  <span className="pt-n">{el.n}</span>
                  <span className="pt-k">{families.find((f) => f.id === el.category)!.code}</span>
                  <b className="pt-sym">{el.sym}</b>
                  <span className="pt-name">{el.name}</span>
                </button>
              ))}

              <aside className={`pt-card pt-${active.category}`} id="pt-card" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={active.name} className="pt-card-in" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .2, ease }}>
                    <div className="pt-big" aria-hidden="true">
                      <span className="pt-n">{active.n}</span>
                      <b>{active.sym}</b>
                      <span className="pt-k">{fam.code}</span>
                    </div>
                    <div className="pt-head">
                      <span className="pt-eyebrow">{fam.name} · element {String(active.n).padStart(2, "0")}</span>
                      <h3>{active.name}</h3>
                      <p>{active.description}</p>
                    </div>
                    <div className="pt-meta">
                      <div>
                        <h4>Used for</h4>
                        <ul>{active.usedFor.map((u) => <li key={u}>{u}</li>)}</ul>
                      </div>
                      {foundIn.length > 0 && (
                        <div className="pt-found">
                          <h4>Found in</h4>
                          <ul>{foundIn.map((b) => <li key={b.id}>{b.name}</li>)}</ul>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </aside>

              <div className="pt-legend" role="group" aria-label="Filter by family">
                {families.map((f) => (
                  <button key={f.id} type="button" className={`pt-${f.id}`} aria-pressed={family === f.id} onClick={() => { take(); setFamily(family === f.id ? null : f.id); }}>
                    <i aria-hidden="true" />{f.name}<span>{technologies.filter((t) => t.category === f.id).length}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-trace">
              <span className="pt-eyebrow">Trace elements<small>also in the toolkit</small></span>
              <ul>
                {toolkit.map((name, i) => (
                  <li key={name}><span className="pt-n">{elements.length + i + 1}</span><b>{symbolOf(name)}</b><span className="pt-name">{name}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
