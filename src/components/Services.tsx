import { useState, useEffect } from "react";
import { Plus, Minus, ArrowRight, CheckCircle2 } from "lucide-react";
import { Service } from "../data";
import ScrollReveal from "./ScrollReveal";
import { fetchServices, ServiceDetail, DEFAULT_EXTENDED_SERVICES } from "../lib/db";
import { supabase } from "../lib/supabaseClient";

interface ServicesProps {
  initialServices?: ServiceDetail[];
}

export default function Services({ initialServices }: ServicesProps) {
  const [services, setServices] = useState<ServiceDetail[]>(initialServices && initialServices.length > 0 ? initialServices : DEFAULT_EXTENDED_SERVICES);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadServicesData = () => {
      fetchServices().then((data) => {
        if (active) {
          setServices(data);
        }
      });
    };

    loadServicesData();

    // Subscribe to live database modifications
    const channel = supabase.channel('public_services_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_services' }, () => {
        loadServicesData();
      })
      .subscribe();

    return () => {
      active = false;
      channel.unsubscribe();
    };
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section id="services" className="py-24 md:py-32 relative bg-[#0A0A0A] border-b border-white/5 overflow-hidden">
      {/* Background soft glow accent */}
      <div className="absolute right-0 top-1/4 w-[400px] h-[400px] rounded-full radial-glow opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Heading */}
        <ScrollReveal variant="fade-up">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-12 h-[1px] bg-accent"></span>
                <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
                  OUR CAPABILITIES
                </span>
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
                Crafting Digital<br />
                <span className="text-white/20 italic font-light">
                  Edge &amp; Efficiency
                </span>
              </h1>
            </div>
            <div className="md:col-span-7 flex items-end">
              <p className="font-sans text-base md:text-lg text-text-muted leading-relaxed max-w-xl">
                We engineer full-cycle solutions with unwavering attention to precision. We bridge the gap between complex software engineering and high-end visual luxury.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Capabilities Accordion List */}
        <div className="flex flex-col border-t border-white/10 mt-12">
          {services.map((service, index) => {
            const isExpanded = expandedId === service.id;
            const stepNum = `0${index + 1}`;
            return (
              <ScrollReveal
                key={service.id}
                variant="fade-up"
                threshold={0.05}
                id={`service-row-${service.id}`}
                className={`group border-b border-white/10 transition-all duration-500 ease-out ${
                  isExpanded ? "bg-surface-elevated" : "hover:bg-surface/50"
                }`}
              >
                {/* Accordion Trigger Row */}
                <button
                  onClick={() => toggleExpand(service.id)}
                  className="w-full text-left py-8 px-4 flex flex-col md:flex-row md:items-center justify-between gap-6 focus:outline-none focus:bg-surface-elevated/80"
                  aria-expanded={isExpanded}
                  aria-controls={`service-content-${service.id}`}
                >
                  <div className="flex items-center gap-6 md:gap-12 flex-1">
                    {/* Index Number */}
                    <span className="font-mono text-xs md:text-sm text-text-muted tracking-widest group-hover:text-accent transition-colors">
                      {stepNum}
                    </span>
                    
                    {/* Title & Short Description */}
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-sans text-xl md:text-2xl font-bold text-text-primary group-hover:text-white transition-colors">
                        {service.title}
                      </h3>
                      <p className="font-sans text-sm text-text-muted max-w-xl group-hover:text-[#c3c5d9] transition-colors leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  {/* Icon Indicator (Plus/Minus and Arrow) */}
                  <div className="flex items-center gap-4 self-end md:self-auto">
                    <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:inline">
                      {isExpanded ? "Collapse Details" : "Expand Services"}
                    </span>
                    <div className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center transition-all duration-300 ${
                      isExpanded ? "bg-accent border-accent text-white rotate-180" : "text-text-primary group-hover:border-accent group-hover:text-accent"
                    }`}>
                      {isExpanded ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {/* Expanded Details Panel */}
                <div
                  id={`service-content-${service.id}`}
                  className={`overflow-hidden transition-all duration-500 ease-in-out ${
                    isExpanded ? "max-h-[800px] opacity-100 py-6 border-t border-white/5" : "max-h-0 opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="px-4 md:px-16 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                    
                    {/* Detailed Bullets */}
                    <div className="lg:col-span-6 flex flex-col gap-4">
                      <h4 className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
                        Service Deliverables
                      </h4>
                      <ul className="flex flex-col gap-3">
                        {service.details.map((detail, dIdx) => (
                          <li key={dIdx} className="flex items-start gap-3">
                            <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                            <span className="font-sans text-sm text-text-primary leading-relaxed">
                              {detail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Capabilities Tags */}
                    <div className="lg:col-span-3 flex flex-col gap-4">
                      <h4 className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
                        Product Scopes
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {service.capabilities.map((cap, cIdx) => (
                          <span
                            key={cIdx}
                            className="font-mono text-[11px] bg-white/5 border border-white/10 text-text-primary px-3 py-1.5 rounded-sm"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Tech Stack */}
                    <div className="lg:col-span-3 flex flex-col gap-4">
                      <h4 className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
                        Standard Stack
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {service.techStack.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="font-mono text-[11px] bg-accent/10 border border-accent/20 text-accent px-3 py-1.5 rounded-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}
