import React, { MouseEvent } from "react";
import { ArrowUp } from "lucide-react";

export default function Footer() {
  const scrollToTop = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-[#0E0E0F] py-16 md:py-24 border-t border-white/5 relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute inset-0 grid-bg opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col gap-12">
        
        {/* Top Segment */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-12 border-b border-white/5">
          
          {/* Logo segment */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-2xl font-black tracking-tighter text-text-primary">
                KLYDE
              </span>
              <span className="w-1.5 h-1.5 bg-accent rounded-full"></span>
            </div>
            <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">
              DIGITAL PRODUCT EXCELLENCE
            </span>
          </div>

          {/* Social Channels Coordinates */}
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors focus:outline-none focus:text-accent"
            >
              TWITTER / X
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors focus:outline-none focus:text-accent"
            >
              LINKEDIN
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors focus:outline-none focus:text-accent"
            >
              INSTAGRAM
            </a>
            <a
              href="#about"
              className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors focus:outline-none focus:text-accent"
            >
              PRIVACY POLICY
            </a>
          </div>

          {/* Tactile Back to top trigger */}
          <button
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent hover:bg-accent/5 active:scale-90 transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-accent self-end md:self-auto"
            aria-label="Back to top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>

        </div>

        {/* Bottom Segment */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-text-muted">
          <span>
            © 2026 KLYDE STUDIO. ALL RIGHTS RESERVED.
          </span>
          <span className="flex items-center gap-1.5">
            MADE BY SAIM &amp; FAIZ RASOOL
            <span className="w-1 h-1 bg-accent rounded-full animate-pulse" />
          </span>
        </div>

      </div>
    </footer>
  );
}
