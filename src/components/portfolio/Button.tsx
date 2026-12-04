import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";

/* Shared parts of every button. Motion lives in buttons.css. */

/* A label whose letters roll up to a copy of themselves one after another, so
   the word ripples like a wave passing through it. Screen readers get the
   plain word. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      <span className="roll-word" aria-hidden="true">
        {Array.from(children, (ch, i) => {
          const c = ch === " " ? "\u00a0" : ch;
          return <span key={i} className="roll-ch" style={{ "--i": i } as CSSProperties}><span data-ch={c}>{c}</span></span>;
        })}
      </span>
    </span>
  );
}

/* Icon disc whose arrow leaves one side as its twin arrives from the other. */
export function Swap({ icon: Icon, to = "ne" }: { icon: LucideIcon; to?: "ne" | "down" | "up" | "left" | "right" }) {
  return <span className={`swap to-${to}`} aria-hidden="true"><Icon /><Icon /></span>;
}
