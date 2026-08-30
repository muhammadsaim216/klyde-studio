import { useState, useEffect } from "react";
import { TEAM_MEMBERS, TeamMember } from "../data";
import ScrollReveal from "./ScrollReveal";
import { fetchTeam } from "../lib/db";

export default function About() {
  const [team, setTeam] = useState<TeamMember[]>(TEAM_MEMBERS);

  useEffect(() => {
    let active = true;
    fetchTeam().then((data) => {
      if (active) {
        setTeam(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="about" className="py-24 md:py-32 relative bg-surface border-b border-white/5">
      
      {/* Background visual elements */}
      <div className="absolute right-0 top-0 w-96 h-96 rounded-full radial-glow opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Two-Column Grid: Image Left, Leadership philosophy Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          
          {/* Founders Editorial Black & White Image Block */}
          <ScrollReveal variant="fade-right" className="col-span-12 lg:col-span-5 relative group">
            {/* Soft decorative backdrop glow on hover */}
            <div className="absolute inset-0 bg-accent/15 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-700 pointer-events-none" />
            
            <div className="overflow-hidden rounded-md border border-white/10 relative z-10">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuABCVP5o9KkCJVpyfgsvkeyvNdQidikjKVqRuhB2BYWMLXOGC-5a_ztvY-vFdR9AUN3DtVKEQUbysGmivZ04r2YgGI3yLUwrPG-vLjWNw6W8O-K4hdNavlNHI67Kf_d4X_r5_t266DfcMoLVaPKUSMjc3bknyjuKHK7e3o_dk3FBrLuq9NhW9kwViMVlVnG2Fp3SFv1vAgIxovNxDk_l4ereZjThlGHtnVCO6SzUg0Fh-i0YFpzSQzgkA"
                alt="Muhammad Saim and Faiz Rasool — Founders of Klyde"
                loading="lazy"
                decoding="async"
                width={800}
                height={1000}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/5] object-cover filter grayscale hover:grayscale-0 transition-all duration-700 ease-out rounded-md"
              />
            </div>
            
            {/* Small absolute overlay info plate */}
            <div className="absolute -bottom-4 -right-4 bg-[#0A0A0A]/90 backdrop-blur-md px-4 py-3 border border-white/10 rounded-sm z-20 hidden sm:block">
              <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase block">
                STUDIO DIRECTORS
              </span>
              <span className="font-sans text-xs font-bold text-text-primary">
                Saim &amp; Faiz Rasool
              </span>
            </div>
          </ScrollReveal>

          {/* Philosophy and Bios Column */}
          <ScrollReveal variant="fade-left" className="col-span-12 lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-12 h-[1px] bg-accent"></span>
              <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
                ABOUT THE STUDIO
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary mb-8 leading-tight">
              Driven by Craft.<br />
              <span className="text-white/20 italic font-light">
                Guided by Technical Rigor.
              </span>
            </h1>
            
            <p className="font-sans text-base md:text-lg text-text-muted leading-relaxed mb-6">
              Founded by Muhammad Saim and Faiz Rasool, Klyde is a boutique digital product studio. We operate on the foundational principle that high-end software should look visually breathtaking and function with mathematically flawless performance.
            </p>
            <p className="font-sans text-base text-text-muted leading-relaxed mb-10">
              We remain a deliberate boutique studio by choice. We take on a highly select number of projects each year. This guarantees that both founders are directly involved in writing your code, configuring your system architecture, and mapping your user journeys.
            </p>

            {/* Individual Founder Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
              {team.map((member) => (
                <div key={member.name} className="flex flex-col gap-2.5">
                  <span className="font-mono text-[10px] tracking-widest text-accent uppercase font-bold">
                    {member.role}
                  </span>
                  <h4 className="font-sans text-lg font-bold text-text-primary">
                    {member.name}
                  </h4>
                  <p className="font-sans text-sm text-text-muted leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>

        </div>

      </div>
    </section>
  );
}
