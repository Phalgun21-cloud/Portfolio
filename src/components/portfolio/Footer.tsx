import { ArrowUpRight, AtSign, BriefcaseBusiness, FolderGit2, Link2, Mail, type LucideIcon } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { FooterClock, FooterTop } from "./FooterLive";
import { FooterMark } from "./FooterMark";

/* Footer: three short columns (where to go, where else to find me, what I am
   up to now), the name as a signature that ripples under the cursor, and a
   floating dock with a back-to-top orb that fills as you scroll. */

const sections = [
  { label: "About", id: "about" }, { label: "Stack", id: "skills" }, { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" }, { label: "Achievements", id: "achievements" }, { label: "Contact", id: "contact" },
];
const icons: Record<string, LucideIcon> = { github: FolderGit2, linkedin: BriefcaseBusiness, x: AtSign, twitter: AtSign };
const iconFor = (label: string) => icons[label.toLowerCase()] ?? Link2;

export function Footer() {
  const { profile, socials, isDemo } = portfolio;
  const year = new Date().getFullYear();
  return (
    <footer className="ft">
      <div className="container">
        <div className="ft-cols">
          <nav className="ft-col" aria-label="Footer navigation">
            <h2>Navigate</h2>
            <ul>
              {sections.map((s, i) => (
                <li key={s.id}><a className="ft-link" href={`#${s.id}`}><span>{String(i + 1).padStart(2, "0")}</span>{s.label}<ArrowUpRight aria-hidden="true" /></a></li>
              ))}
            </ul>
          </nav>

          <div className="ft-col">
            <h2>Elsewhere</h2>
            <ul>
              {socials.map((link) => {
                const Icon = iconFor(link.label);
                const live = link.url.startsWith("https://");
                const inner = <><span className="ft-icon" aria-hidden="true"><Icon /></span>{link.label}<ArrowUpRight aria-hidden="true" /></>;
                return <li key={link.label}>{live
                  ? <a className="ft-link ft-social" href={link.url} target="_blank" rel="noreferrer">{inner}</a>
                  : <span className="ft-link ft-social" aria-disabled="true">{inner}</span>}</li>;
              })}
              <li><a className="ft-link ft-social" href={`mailto:${profile.email}`}><span className="ft-icon" aria-hidden="true"><Mail /></span>Email<ArrowUpRight aria-hidden="true" /></a></li>
            </ul>
          </div>

          <div className="ft-col ft-now">
            <h2>Now</h2>
            <p className="ft-status"><i aria-hidden="true" />{profile.availability}</p>
            <p className="ft-place">{profile.location}</p>
            <FooterClock />
          </div>
        </div>

        <FooterMark name={profile.name} />

        <div className="ft-dock">
          <span>© {year} {profile.name}</span>
          {isDemo && <span className="ft-demo">Demo portfolio. Profile, projects and credentials are illustrative.</span>}
          <span className="ft-made">Designed and built by hand</span>
          <FooterTop />
        </div>
      </div>
    </footer>
  );
}
