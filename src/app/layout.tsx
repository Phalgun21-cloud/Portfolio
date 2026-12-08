import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Caveat, Newsreader } from "next/font/google";
import { PortfolioBackground } from "@/components/portfolio/PortfolioBackground";
import { ButtonFx } from "@/components/portfolio/ButtonFx";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";
import "./globals.css";
import "../styles/background.css";
import "../styles/navbar.css";
import "../styles/concepts.css";
import "../styles/classic.css";
import "../styles/restored.css";
import "../styles/frame.css";
import "../styles/flow.css";
import "../styles/buttons.css";
import "../styles/crystal.css";
import "../styles/hero.css";
import "../styles/profile.css";
import "../styles/journey.css";
import "../styles/footer.css";
import "../styles/stack.css";

const hand = Caveat({ subsets: ["latin"], weight: ["500", "600"], display: "swap", variable: "--font-hand" });
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], display: "swap", variable: "--font-newsreader" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Phalgun Bhirud — AI & Data Science Student · Full-Stack Developer",
  description: "Demo portfolio for a second-year AI & Data Science student building full-stack applications and applied-AI tools.",
  keywords: ["AI and data science student", "developer portfolio", "full-stack developer", "applied AI"],
  authors: [{ name: "Phalgun Bhirud" }],
  openGraph: {
    type: "website",
    title: "Phalgun Bhirud — AI & Data Science Student · Full-Stack Developer",
    description: "Engineering meets experience. Fictional demo portfolio.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Phalgun Bhirud — AI & Data Science student portfolio (demo)" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Phalgun Bhirud — AI & Data Science Student · Full-Stack Developer",
    description: "Engineering meets experience. Fictional demo portfolio.",
    images: ["/og.png"],
  },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable} ${serif.variable} ${hand.variable}`} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem('portfolio-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){}`}} /></head><body><SmoothScroll /><ButtonFx /><PortfolioBackground />{children}</body></html>;
}
