import { VALUE_PROPS } from "../data";
import { Hammer, Target, Activity, Star } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import Tilt3DCard from "./Tilt3DCard";

export default function WhyKlyde() {
  const getIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Star className="w-5 h-5 text-accent" />;
      case 1:
        return <Target className="w-5 h-5 text-accent" />;
      case 2:
        return <Activity className="w-5 h-5 text-accent" />;
      case 3:
        return <Hammer className="w-5 h-5 text-accent" />;
      default:
        return <Star className="w-5 h-5 text-accent" />;
    }
  };

  return (
    <section id="why-klyde" className="py-24 md:py-32 relative bg-[#0A0A0A] border-b border-white/5">
      
      {/* Background subtle mesh line overlay */}
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Header content */}
        <ScrollReveal variant="fade-up">
          <div className="max-w-2xl mb-16">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-12 h-[1px] bg-accent"></span>
              <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
                OUR BRAND PHILOSOPHY
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
              Why<br />
              <span className="text-white/20 italic font-light">
                Klyde Studio
              </span>
            </h2>
          </div>
        </ScrollReveal>

        {/* Value Proposition Grid - Asymmetric Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {VALUE_PROPS.map((prop, idx) => {
            // Apply varied column heights/offsets on desktop to keep it looking editorial
            const isStaggered = idx % 2 === 1;
            return (
              <ScrollReveal
                key={prop.title}
                variant="fade-up"
                delay={idx * 0.15}
                className={isStaggered ? "md:translate-y-6" : ""}
              >
                <Tilt3DCard maxTilt={8} scaleOnHover={1.02} className="h-full">
                  <div className="glass-card p-8 md:p-10 rounded-md flex flex-col gap-5 h-full">
                    {/* Decorative Icon Circle */}
                    <div className="w-10 h-10 rounded-full bg-accent/5 border border-accent/20 flex items-center justify-center">
                      {getIcon(idx)}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">
                        METRIC 0{idx + 1}
                      </span>
                      <h3 className="font-sans text-xl md:text-2xl font-bold text-text-primary">
                        {prop.title}
                      </h3>
                      <p className="font-sans text-sm md:text-base text-text-muted leading-relaxed">
                        {prop.description}
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Clear spacer for staggered grid offset */}
        <div className="hidden md:block h-6" />

      </div>
    </section>
  );
}
