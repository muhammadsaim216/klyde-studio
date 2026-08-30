/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { MouseEvent, useState, useEffect, Suspense, lazy } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useScroll, useSpring, motion, AnimatePresence } from "motion/react";
import Navigation from "./components/Navigation";
import Scroll3DContainer from "./components/Scroll3DContainer";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Process from "./components/Process";
import About from "./components/About";
import WhyKlyde from "./components/WhyKlyde";
import Blog from "./components/Blog";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ScrollReveal from "./components/ScrollReveal";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { seedFirestoreIfEmpty } from "./lib/db";

const InteractiveShader = lazy(() => import("./components/InteractiveShader"));
const Interactive3DSpace = lazy(() => import("./components/Interactive3DSpace"));
const ClientPortal = lazy(() => import("./components/ClientPortal"));

export default function App() {
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    seedFirestoreIfEmpty();
  }, []);

  // Smooth scroll handler for quick anchors
  const handleScrollTo = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      window.history.pushState(null, "", href);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] overflow-x-hidden selection:bg-accent selection:text-white">
      
      {/* Sleek Progress Indicator */}
      {!prefersReducedMotion && (
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-accent origin-left z-[100]"
          style={{ scaleX }}
        />
      )}
      
      {/* Premium Navigation Header */}
      <Navigation onOpenPortal={() => setIsPortalOpen(true)} />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-24 pb-16 px-6 md:px-12 relative overflow-hidden">
        
        {/* Subtle background drafting paper pattern */}
        <div className="absolute inset-0 grid-bg opacity-15 pointer-events-none" />

        {/* Dynamic GPU WebGL Background Shader (Cleanly respects prefers-reduced-motion) */}
        {!prefersReducedMotion && (
          <Suspense fallback={null}>
            <InteractiveShader />
          </Suspense>
        )}

        {/* Dynamic Interactive 3D Particle Constellation Map */}
        {!prefersReducedMotion && (
          <Suspense fallback={null}>
            <Interactive3DSpace />
          </Suspense>
        )}

        {/* Soft center ambient back-glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full radial-glow opacity-10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-12 gap-6 items-center">
          <ScrollReveal 
            variant="stagger-container" 
            className="col-span-12 lg:col-span-10 flex flex-col items-start gap-8 mt-12 lg:mt-0"
          >
            
            {/* Lead Technical Metadata Label */}
            <ScrollReveal variant="stagger-item">
              <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-sm">
                <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping"></span>
                <span className="font-mono text-[9px] tracking-[0.2em] text-accent uppercase">
                  ESTABLISHED 2026 / DIGITAL EXCELLENCE
                </span>
              </div>
            </ScrollReveal>

            {/* Editorial Massive Display Title */}
            <ScrollReveal variant="stagger-item">
              <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] text-text-primary">
                We build digital<br />
                products that<br />
                <span className="text-white/20 italic font-light">
                  move business.
                </span>
              </h1>
            </ScrollReveal>

            {/* Supporting Copy */}
            <ScrollReveal variant="stagger-item">
              <p className="font-sans text-base sm:text-lg md:text-xl text-text-muted max-w-2xl leading-relaxed">
                Klyde is a premium software house and digital product studio. We translate heavy technical engineering and exquisite editorial interface design into functional leverage for industry leaders.
              </p>
            </ScrollReveal>

            {/* Dynamic Tactile Action Triggers */}
            <ScrollReveal variant="stagger-item" className="flex flex-wrap gap-4 mt-4">
              <a
                href="#contact"
                onClick={(e) => handleScrollTo(e, "#contact")}
                className="font-mono text-[11px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white active:scale-95 px-8 py-4 rounded-full border border-white/5 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent"
              >
                Start a Project
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#projects"
                onClick={(e) => handleScrollTo(e, "#projects")}
                className="font-mono text-[11px] tracking-widest uppercase text-text-primary bg-transparent hover:bg-white/5 active:scale-95 px-8 py-4 rounded-full border border-white/10 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-accent"
              >
                View Selected Work
              </a>
            </ScrollReveal>

          </ScrollReveal>
        </div>

        {/* Scroll down mouse indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 hidden sm:flex">
          <span className="font-mono text-[8px] tracking-[0.3em] text-text-muted uppercase">
            Scroll to explore
          </span>
          <div className="w-6 h-10 border border-white/10 rounded-full flex items-start justify-center p-1.5">
            <span className="w-1 h-2 bg-accent rounded-full animate-bounce"></span>
          </div>
        </div>

      </section>

      {/* Introduction Statement Section */}
      <section className="py-24 md:py-36 px-6 md:px-12 bg-surface border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 items-center">
          <ScrollReveal variant="fade-up" className="col-span-12 lg:col-span-10 lg:col-start-2 text-center md:text-left flex flex-col gap-6">
            <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase block">
              STUDIO CORE THESIS
            </span>
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-text-primary leading-[1.1] tracking-tight">
              “Engineering excellence meets uncompromising design. We transform complex digital challenges into elegant, highly-performant realities.”
            </h2>
          </ScrollReveal>
        </div>
      </section>

      {/* Services Section */}
      <Scroll3DContainer intensity={0.7}>
        <Services />
      </Scroll3DContainer>

      {/* Selected Projects */}
      <Projects />

      {/* Development Lifecycles */}
      <Process />

      {/* Leadership Details */}
      <Scroll3DContainer intensity={0.7}>
        <About />
      </Scroll3DContainer>

      {/* Why Klyde Brand Philosophy */}
      <Scroll3DContainer intensity={0.7}>
        <WhyKlyde />
      </Scroll3DContainer>

      {/* Dynamic Publications Insights Section */}
      <Blog />

      {/* Final Action CTA Block */}
      <section className="py-24 bg-[#0A0A0A] px-6 md:px-12 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full radial-glow opacity-20 blur-3xl pointer-events-none" />
        
        <ScrollReveal variant="fade-up" className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center gap-8">
          <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
            LET'S COLLABORATE
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-black text-text-primary tracking-tight leading-none">
            Ready to build<br />
            something exceptional?
          </h2>
          <p className="font-sans text-base md:text-lg text-text-muted max-w-lg leading-relaxed">
            Let's discuss how we can engineer your next digital advantage. Secure an onboarding coordinates call with Saim and Faiz Rasool today.
          </p>
          <a
            href="#contact"
            onClick={(e) => handleScrollTo(e, "#contact")}
            className="font-mono text-[11px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white active:scale-95 px-8 py-4 rounded-full border border-white/5 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            Initiate Consultation
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </ScrollReveal>
      </section>

      {/* Contact Inquiry Form */}
      <Contact />

      {/* Footer */}
      <Footer />

      {/* Interactive Portal Interface */}
      <AnimatePresence>
        {isPortalOpen && (
          <Suspense fallback={null}>
            <ClientPortal onClose={() => setIsPortalOpen(false)} />
          </Suspense>
        )}
      </AnimatePresence>

    </div>
  );
}

