"use client";

import { ArrowUp, ArrowUpRight, AtSign, Briefcase, Copy, Download, FolderGit2, Home, Layers3, Menu, Moon, Sparkles, Sun, Trophy, UserRound, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { portfolio } from "@/data/portfolio";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { Roll, Swap } from "./Button";
import { CommandPalette, type Command } from "./CommandPalette";
import { goTo, holdScroll } from "./SmoothScroll";
import { trackLight } from "./motion-kit";

/* Floating header: three glass islands (brand · links · actions) that drift
   on their own and tighten into one cluster once you scroll. A soft light
   follows the cursor inside each island; the active link fills with lime as
   you read through its section; once scrolled, the brand mark flips to an
   arrow that takes you back to the top. Always stays in view, floating, as you
   scroll; full-screen menu on small screens. */

const links = [
  { label: "About", id: "about", icon: UserRound }, { label: "Stack", id: "skills", icon: Layers3 },
  { label: "Projects", id: "projects", icon: FolderGit2 }, { label: "Experience", id: "experience", icon: Briefcase },
  { label: "Achievements", id: "achievements", icon: Trophy }, { label: "Contact", id: "contact", icon: AtSign },
];
const sectionIds = ["home", ...links.map((link) => link.id)];
const ease = [.2, .8, .2, 1] as const;

export function Navbar() {
  const { profile } = portfolio;
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [light, setLight] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const active = useScrollSpy(sectionIds, -120);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: .001 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const section = document.getElementById(active);
    if (section && header.current) {
      const b = section.getBoundingClientRect();
      const read = Math.min(1, Math.max(0, (window.innerHeight * .35 - b.top) / Math.max(1, b.height)));
      // Written straight onto the fill as a transform: a custom property on
      // the header would make every element inside it restyle on each scroll.
      const fill = header.current.querySelector<HTMLElement>(".nx-read");
      const next = `translateX(${((read - 1) * 100).toFixed(1)}%)`;
      if (fill && fill.style.transform !== next) fill.style.transform = next;
    }
    setScrolled(y > 12);
  });

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setLight(document.documentElement.dataset.theme === "light");
      setScrolled(window.scrollY > 12);
      setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    });
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPaletteOpen((v) => !v); }
      else if (event.key === "Escape" && menuButton.current?.getAttribute("aria-expanded") === "true") { setMenuOpen(false); menuButton.current.focus(); }
    };
    const wide = matchMedia("(min-width: 1025px)");
    const onWide = () => { if (wide.matches) setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", onKey); wide.removeEventListener("change", onWide); };
  }, []);

  // Lock page scroll behind the full-screen menu and the command palette.
  useEffect(() => { holdScroll(menuOpen, "menu", true); return () => holdScroll(false, "menu"); }, [menuOpen]);
  useEffect(() => { holdScroll(paletteOpen, "palette"); return () => holdScroll(false, "palette"); }, [paletteOpen]);

  const toggleTheme = () => {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "dark";
    try { localStorage.setItem("portfolio-theme", next ? "light" : "dark"); } catch { /* Theme still works when storage is unavailable. */ }
  };
  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {});
  };

  const commands = useMemo<Command[]>(() => [
    { id: "home", label: "Home", group: "Sections", icon: <Home />, run: () => goTo("home") },
    ...links.map((link, i) => ({ id: link.id, label: link.label, group: "Sections", hint: `0${i + 1}`, icon: <link.icon />, run: () => goTo(link.id) })),
    { id: "theme", label: light ? "Switch to dark theme" : "Switch to light theme", group: "Actions", icon: light ? <Moon /> : <Sun />, run: toggleTheme },
    { id: "copy", label: "Copy email address", group: "Actions", hint: profile.email, icon: <Copy />, run: copyEmail },
    { id: "talk", label: "Start a conversation", group: "Actions", icon: <Sparkles />, run: () => goTo("contact") },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [light, profile.email]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        ref={header}
        className={`nx ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}
        initial={{ y: -28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: .5, ease }}
      >
        <div className="nx-bar">
          <div className="nx-island nx-island-brand" onPointerMove={trackLight}>
            <a className="nx-brand" href="#home" aria-label={scrolled ? "Back to top" : `${profile.name}, home`} onClick={() => setMenuOpen(false)}>
              <span className="nx-mark" aria-hidden="true">
                <span className="nx-mark-face">{profile.initials}</span>
                <span className="nx-mark-face nx-mark-back"><ArrowUp /></span>
                <i />
              </span>
              <span className="nx-brand-text" aria-hidden="true"><strong>{profile.name}</strong><small>AI &amp; DS · Full-stack</small></span>
            </a>
          </div>

          <nav className="nx-island nx-links" aria-label="Primary navigation" onMouseLeave={() => setHovered(null)} onPointerMove={trackLight}>
            {links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={active === link.id ? "is-active" : ""}
                aria-current={active === link.id ? "location" : undefined}
                onMouseEnter={() => setHovered(link.id)}
                onFocus={() => setHovered(link.id)}
                onBlur={() => setHovered(null)}
              >
                {hovered === link.id && <motion.span layoutId="nx-hover" className="nx-hover" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                {active === link.id && <motion.span layoutId="nx-active" className="nx-active" transition={{ type: "spring", stiffness: 360, damping: 32 }}><i className="nx-read" /></motion.span>}
                <span className="nx-label"><Roll>{link.label}</Roll></span>
              </a>
            ))}
            <motion.span className="nx-progress" style={{ scaleX: progress }} aria-hidden="true" />
          </nav>

          <div className="nx-island nx-actions" onPointerMove={trackLight}>
            <button type="button" className="nx-cmd" onClick={() => setPaletteOpen(true)} aria-label="Open command palette" aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}>
              <span className="nx-cmd-text">Search</span><kbd>{isMac ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>
            </button>
            <button type="button" className="nx-icon" onClick={toggleTheme} aria-label={`Switch to ${light ? "dark" : "light"} theme`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={light ? "moon" : "sun"} className="nx-swap" initial={{ rotate: -90, scale: .5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: .5, opacity: 0 }} transition={{ duration: .22, ease }}>
                  {light ? <Moon /> : <Sun />}
                </motion.span>
              </AnimatePresence>
            </button>
            <a className="nx-cta" data-magnetic href="#contact" onClick={() => setMenuOpen(false)}><Roll>Let’s talk</Roll><Swap icon={ArrowUpRight} /></a>
            <button ref={menuButton} type="button" className="nx-icon nx-burger" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls={menuOpen ? "nx-menu" : undefined} aria-label={menuOpen ? "Close menu" : "Open menu"}>
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div id="nx-menu" className="nx-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25, ease }}>
              <nav aria-label="Menu">
                {links.map((link, index) => (
                  <motion.a
                    key={link.id}
                    href={`#${link.id}`}
                    aria-current={active === link.id ? "location" : undefined}
                    onClick={() => setMenuOpen(false)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: .04 + index * .04, duration: .3, ease }}
                  >
                    <span aria-hidden="true">0{index + 1}</span>{link.label}<ArrowUpRight aria-hidden="true" />
                  </motion.a>
                ))}
              </nav>
              <div className="nx-menu-tools">
                <button type="button" onClick={toggleTheme}>{light ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}{light ? "Dark theme" : "Light theme"}</button>
                <button type="button" onClick={copyEmail}><Copy aria-hidden="true" />{copied ? "Copied!" : "Copy email"}</button>
                {profile.resumeUrl
                  ? <a href={profile.resumeUrl} download><Download aria-hidden="true" />Résumé</a>
                  : <button type="button" disabled title="Résumé is not configured yet"><Download aria-hidden="true" />Résumé</button>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
      <span className="nx-toast" role="status" aria-live="polite">{copied ? "Email copied to clipboard" : ""}</span>
    </MotionConfig>
  );
}
