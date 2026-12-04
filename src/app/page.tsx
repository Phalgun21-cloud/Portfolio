import { About } from "@/components/portfolio/About";
import { Contact } from "@/components/portfolio/Contact";
import { Achievements } from "@/components/portfolio/Achievements";
import { Footer } from "@/components/portfolio/Footer";
import { Hero } from "@/components/portfolio/Hero";
import { Navbar } from "@/components/portfolio/Navbar";
import { Projects } from "@/components/portfolio/Projects";
import { Skills } from "@/components/portfolio/Skills";
import { ProfessionalStory } from "@/components/portfolio/Timeline";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <ProfessionalStory />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
