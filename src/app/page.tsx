import Connect from "@/components/Connect";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import KeepTextClear from "@/components/KeepTextClear";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import SectionDivider from "@/components/SectionDivider";
import TechStack from "@/components/TechStack";

export default function Home() {
  return (
    <>
      <KeepTextClear />
      <Nav />
      <main>
        <Hero />
        <Intro />
        {/* The work comes before the tools, so a recruiter reaches it sooner (Jared, 2026-12-30). */}
        <SectionDivider />
        <Experience />
        <SectionDivider />
        <Projects />
        <SectionDivider wide />
        <TechStack />
        <SectionDivider />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
