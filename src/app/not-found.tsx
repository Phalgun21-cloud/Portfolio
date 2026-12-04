import { ArrowLeft, FolderOpen, Orbit } from "lucide-react";
import Link from "next/link";
export default function NotFound(){return <main className="not-found"><div className="not-found-grid"/><Orbit/><p className="eyebrow">Error / 404</p><h1>Looks like this route<br/><span>doesn&apos;t exist.</span></h1><p>The path may have moved, or perhaps it was never committed.</p><div><Link className="button button-primary" href="/"><ArrowLeft/>Return home</Link><Link className="button button-secondary" href="/#projects"><FolderOpen/>View projects</Link></div></main>}
