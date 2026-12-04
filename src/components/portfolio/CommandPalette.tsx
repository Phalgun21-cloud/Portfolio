"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

/* Keyboard-first command palette: filter sections and actions, move with the
   arrow keys, run with Enter, close with Esc or a click outside. */

export type Command = { id: string; label: string; group: string; hint?: string; icon: ReactNode; run: () => void };

export function CommandPalette({ open, onClose, commands }: { open: boolean; onClose: () => void; commands: Command[] }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const listId = useId();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => `${c.label} ${c.group} ${c.hint ?? ""}`.toLowerCase().includes(q)) : commands;
  }, [commands, query]);

  // Focus the search field on open; give focus back to the trigger on close.
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => { cancelAnimationFrame(frame); returnFocus.current?.focus?.(); };
  }, [open]);

  const close = () => { setQuery(""); setIndex(0); onClose(); };
  const run = (command?: Command) => { if (!command) return; close(); requestAnimationFrame(command.run); };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); setIndex((i) => (i + 1) % Math.max(results.length, 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setIndex((i) => (i - 1 + results.length) % Math.max(results.length, 1)); }
    else if (event.key === "Enter") { event.preventDefault(); run(results[index]); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="cmd-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
          <motion.div
            className="cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: -12, scale: .98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: .98 }}
            transition={{ duration: .2, ease: [.2, .8, .2, 1] }}
          >
            <div className="cmd-search">
              <Search aria-hidden="true" />
              <input
                ref={input}
                value={query}
                onChange={(event) => { setQuery(event.target.value); setIndex(0); }}
                placeholder="Jump to a section or run an action…"
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[index] ? `${listId}-${results[index].id}` : undefined}
              />
              <kbd>Esc</kbd>
            </div>
            <ul className="cmd-list" data-lenis-prevent id={listId} role="listbox" aria-label="Commands">
              {results.length === 0 && <li className="cmd-empty">No matches for “{query}”</li>}
              {results.map((command, i) => {
                const header = i === 0 || results[i - 1].group !== command.group ? command.group : null;
                return (
                  <li key={command.id} role="presentation">
                    {header && <span className="cmd-group">{header}</span>}
                    <button
                      type="button"
                      id={`${listId}-${command.id}`}
                      role="option"
                      aria-selected={i === index}
                      className="cmd-item"
                      onMouseEnter={() => setIndex(i)}
                      onClick={() => run(command)}
                    >
                      <span className="cmd-icon" aria-hidden="true">{command.icon}</span>
                      <span className="cmd-label">{command.label}</span>
                      {command.hint && <span className="cmd-hint">{command.hint}</span>}
                      {i === index && <CornerDownLeft className="cmd-enter" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="cmd-foot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span><span><kbd>Esc</kbd> close</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
