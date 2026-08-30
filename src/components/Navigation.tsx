import React, { useState, useEffect, MouseEvent } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

interface NavLink {
  label: string;
  href: string;
}

interface NavigationProps {
  onOpenPortal: () => void;
}

const NAV_LINKS: NavLink[] = [
  { label: "Services", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" }
];

export default function Navigation({ onOpenPortal }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Monitor scroll depth for background adjustments
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Monitor intersection to determine active section highlight
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -50% 0px", // Detect when section is centered in viewport
      threshold: 0
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    NAV_LINKS.forEach((link) => {
      const el = document.querySelector(link.href);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  // Handle accessible keyboard and smooth navigation click
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    
    const targetElement = document.querySelector(href);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
      // Update hash in URL gracefully
      window.history.pushState(null, "", href);
    }
  };

  return (
    <>
      {/* Scroll indicator bar at the absolute top of screen */}
      <div className="scroll-watcher" style={{ transform: "scaleX(0)", display: "none" }} />

      <header
        id="navbar-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
          isScrolled 
            ? "py-4 bg-[#0A0A0B]/80 backdrop-blur-xl border-b border-white/5" 
            : "py-6 bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          
          {/* Logo / Brand Name */}
          <a
            id="brand-logo"
            href="#"
            onClick={(e) => handleLinkClick(e, "#")}
            className="flex items-center gap-2 group focus:outline-none focus:ring-1 focus:ring-accent rounded-sm"
          >
            <span className="font-display text-lg md:text-xl font-extrabold tracking-tighter text-text-primary group-hover:text-accent transition-colors duration-300">
              KLYDE
            </span>
            <span className="w-1.5 h-1.5 bg-accent rounded-full group-hover:scale-150 transition-transform duration-300"></span>
          </a>

          {/* Desktop Navigation */}
          <nav id="desktop-nav" className="hidden md:flex items-center gap-10">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`font-mono text-[11px] tracking-widest uppercase transition-colors duration-300 relative py-1 focus:outline-none focus:text-accent ${
                    isActive 
                      ? "text-accent font-medium" 
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  {link.label}
                  {/* Subtle active underline dot indicator */}
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-accent rounded-full animate-pulse" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Call to Action Button */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={onOpenPortal}
              className="font-mono text-[11px] tracking-widest uppercase text-text-primary bg-white/5 hover:bg-white/10 active:scale-95 px-5 py-3 rounded-full border border-white/10 flex items-center gap-1.5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
            >
              Client Portal
            </button>
            <a
              id="cta-start-project"
              href="#contact"
              onClick={(e) => handleLinkClick(e, "#contact")}
              className="font-mono text-[11px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white active:scale-95 px-6 py-3 rounded-full border border-white/5 flex items-center gap-1.5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-accent"
            >
              Start a Project
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          {/* Mobile Menu Trigger Button */}
          <button
            id="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-text-primary hover:text-accent transition-colors focus:outline-none focus:ring-1 focus:ring-accent rounded"
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer (Glassmorphic Slide-Down) */}
      <div
        id="mobile-nav-drawer"
        className={`fixed inset-0 z-40 bg-[#0A0A0B]/98 backdrop-blur-2xl transition-all duration-500 ease-in-out md:hidden flex flex-col justify-between px-6 pt-28 pb-12 ${
          isMobileMenuOpen 
            ? "translate-y-0 opacity-100 pointer-events-auto" 
            : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-8">
          <span className="font-mono text-[10px] tracking-[0.2em] text-text-muted uppercase border-b border-white/5 pb-2">
            Navigation Index
          </span>
          <nav className="flex flex-col gap-6">
            {NAV_LINKS.map((link, index) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  style={{ transitionDelay: `${index * 50}ms` }}
                  className={`text-3xl font-display font-bold tracking-tight py-2 transition-all duration-300 ${
                    isMobileMenuOpen ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"
                  } ${
                    isActive 
                      ? "text-accent pl-2 border-l-2 border-accent" 
                      : "text-text-primary hover:text-accent"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div 
          className={`flex flex-col gap-3 transition-all duration-700 delay-200 ${
            isMobileMenuOpen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenPortal();
            }}
            className="w-full text-center font-mono text-xs tracking-widest uppercase text-text-primary bg-white/5 hover:bg-white/10 py-4 rounded-full border border-white/10 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer"
          >
            Client Portal
          </button>
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, "#contact")}
            className="w-full text-center font-mono text-xs tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white py-4 rounded-full border border-white/5 flex items-center justify-center gap-2 transition-all duration-300"
          >
            Start a Project
            <ArrowUpRight className="w-4 h-4" />
          </a>
          
          {/* Mobile Footer / Metadata */}
          <div className="flex justify-between items-center text-[10px] font-mono text-text-muted">
            <span>KLYDE STUDIO — © 2026</span>
            <span>HELLO@KLYDE.CO</span>
          </div>
        </div>
      </div>
    </>
  );
}
