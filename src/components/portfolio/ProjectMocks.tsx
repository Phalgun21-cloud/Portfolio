import { useId, type CSSProperties, type ReactNode } from "react";

/* Five bespoke concept interfaces, one per project. Purely decorative
   (aria-hidden by the caller). Parts carry --i so CSS can stage them in
   once the card enters view. */

const at = (i: number) => ({ "--i": i }) as CSSProperties;

function Nexus() {
  return (
    <div className="mk mk-nexus">
      <div className="mk-side">
        {["Product specs", "Meeting notes", "Research", "Support log", "Roadmap"].map((t, i) => <span key={t} className={`mk-in ${i === 2 ? "on" : ""}`} style={at(i)}><i />{t}</span>)}
      </div>
      <div className="mk-main">
        <p className="mk-ask mk-in" style={at(2)}>What did users say about onboarding?</p>
        <div className="mk-answer mk-in" style={at(4)}>
          <b><i />Answer</b>
          {[96, 88, 93, 58].map((w, i) => <span key={i} className="mk-line" style={{ ...at(5 + i), width: `${w}%` }} />)}
          <div className="mk-chips">{["Research", "Meeting notes", "Support log"].map((t, i) => <em key={t} className="mk-in" style={at(9 + i)}>{i + 1} · {t}</em>)}</div>
        </div>
        <div className="mk-prompt mk-in" style={at(12)}>Ask your workspace<u /></div>
      </div>
    </div>
  );
}

function Orbit() {
  return (
    <div className="mk mk-orbit">
      <div className="mk-search mk-in" style={at(0)}><i />desk lamp<small>3 results</small></div>
      <div className="mk-shelf">
        {[["Halo Lamp", "M50 20v14M28 66a22 22 0 0 1 44 0zM50 66v16M38 82h24"], ["Arc Light", "M24 82h24M36 82V46Q36 22 60 22t18 22M66 44h24l-6 14H72z"], ["Orb Mini", "M50 24a20 20 0 1 1-.1 0zM50 64v16M36 80h28"]].map(([name, d], i) => (
          <div key={name} className={`mk-product mk-in ${i === 0 ? "on" : ""}`} style={at(2 + i * 2)}>
            <svg viewBox="0 0 100 100"><path d={d} pathLength={1} /></svg>
            <b>{name}</b><span />
          </div>
        ))}
      </div>
      <div className="mk-cart mk-in" style={at(9)}><span><i />Cart</span><b>Checkout in one step</b></div>
    </div>
  );
}

const TRACE = "M0 92 C20 88 30 70 48 72 S80 84 96 66 S126 40 146 50 S176 78 196 62 S226 18 246 24 S284 60 300 38";

function Pulse() {
  const area = useId();
  return (
    <div className="mk mk-pulse">
      <div className="mk-stats">
        {[["Events", "Live"], ["Latency", "Steady"], ["Signal", "1 anomaly"]].map(([k, v], i) => <div key={k} className="mk-in" style={at(i)}><small>{k}</small><b>{v}</b></div>)}
      </div>
      <div className="mk-chart mk-in" style={at(3)}>
        <svg viewBox="0 0 300 120" preserveAspectRatio="none">
          <defs><linearGradient id={area} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c6ff1a" stopOpacity=".38" /><stop offset="1" stopColor="#c6ff1a" stopOpacity="0" /></linearGradient></defs>
          {[30, 60, 90].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} />)}
          <path className="mk-area" d={`${TRACE} L300 120 L0 120 Z`} fill={`url(#${area})`} />
          <path className="mk-trace" d={TRACE} pathLength={1} />
        </svg>
        <span className="mk-flag" style={at(13)}><i />Anomaly</span>
      </div>
    </div>
  );
}

function Nova() {
  return (
    <div className="mk mk-nova">
      <div className="mk-pipe">
        {["Build", "Test", "Preview", "Release"].map((t, i) => <div key={t} className="mk-stage" style={at(i * 3)}><i /><b>{t}</b><small>{i < 3 ? "Passed" : "Live"}</small></div>)}
      </div>
      <div className="mk-log">
        {["→ install dependencies", "→ type check", "→ run tests", "→ publish preview", "✓ release healthy"].map((t, i) => <span key={t} className="mk-in" style={at(2 + i * 2.4)}>{t}</span>)}
      </div>
    </div>
  );
}

const GRAPH: [number, number, number][] = [[50, 50, 7], [22, 30, 4.5], [78, 26, 4.5], [18, 72, 4], [82, 70, 5], [50, 14, 3.5], [48, 88, 3.5]];

function Atlas() {
  return (
    <div className="mk mk-atlas">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        {GRAPH.slice(1).map(([x, y], i) => <line key={i} className="mk-link" x1="50" y1="50" x2={x} y2={y} pathLength={1} style={at(i)} />)}
        {GRAPH.map(([x, y, r], i) => <circle key={i} className={`mk-node ${i === 0 ? "core" : ""}`} cx={x} cy={y} r={r} style={at(i + 2)} />)}
      </svg>
      <div className="mk-cites">
        <small className="mk-in" style={at(4)}>Sources</small>
        {["Handbook", "Design review", "Incident note"].map((t, i) => <div key={t} className="mk-in" style={at(5 + i * 1.5)}><b>{i + 1}</b><span>{t}<u style={{ width: `${88 - i * 18}%` }} /></span></div>)}
      </div>
    </div>
  );
}

const mocks: Record<string, () => ReactNode> = { nexus: Nexus, orbit: Orbit, pulse: Pulse, nova: Nova, atlas: Atlas };

export function ProjectMock({ id }: { id: string }) {
  const Mock = mocks[id] ?? Nexus;
  return <Mock />;
}
