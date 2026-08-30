import { useState } from "react";
import { PROCESS_STEPS, ProcessStep } from "../data";
import { ShieldCheck, Clock, Users, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2, Layers, Cpu } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import Tilt3DCard from "./Tilt3DCard";

interface PhaseDetail extends ProcessStep {
  duration: string;
  focus: string;
  lead: string;
  checklist: string[];
  deliverables: string[];
  tools: string[];
}

const EXTENDED_STEPS: PhaseDetail[] = [
  {
    ...PROCESS_STEPS[0],
    duration: "Week 1",
    focus: "Discovery, alignment & product specs",
    lead: "Faiz Rasool & Muhammad Saim",
    checklist: [
      "Define business goals, scope limitations, and target performance KPIs",
      "Develop complete technical requirements specifications (TRS) document",
      "Map user journey flows and perform baseline architecture reviews",
      "Conduct competitive landscape analysis & user experience diagnostics",
      "Establish security baselines, repository governance, and compliance specs"
    ],
    deliverables: ["Technical Requirements Spec", "User Journey Maps", "Project Roadmap"],
    tools: ["Figma", "Mermaid.js", "Notion", "GitHub"]
  },
  {
    ...PROCESS_STEPS[1],
    duration: "Week 2",
    focus: "Milestones, architecture & tech roadmaps",
    lead: "Muhammad Saim",
    checklist: [
      "Select optimal cloud infrastructure & relational/NoSQL database schemas",
      "Establish API endpoint blueprints, data models, and request schemas",
      "Establish strict security patterns (CORS, JWT auth, AES-256 data encryption)",
      "Publish full development milestone matrix & delivery velocity schedule",
      "Provision isolated staging environments and container build configs"
    ],
    deliverables: ["Database Schema Blueprint", "API Spec & Endpoints", "Security Policy Doc"],
    tools: ["Supabase", "Cloud SQL", "Docker", "Postman"]
  },
  {
    ...PROCESS_STEPS[2],
    duration: "Weeks 3-4",
    focus: "User interfaces, prototypes & design systems",
    lead: "Faiz Rasool",
    checklist: [
      "Establish custom color palette, responsive typography grids & tokens",
      "Create high-fidelity interactive clickable Figma prototypes",
      "Construct a highly modular component design library in Tailwind CSS",
      "Perform usability contrast audits & WCAG AA accessibility checks",
      "Prepare vector assets, micro-animations, and visual design assets"
    ],
    deliverables: ["Clickable Figma Prototype", "Tailwind Design System", "Vector Asset Library"],
    tools: ["Figma", "Lucide Icons", "Tailwind CSS", "Framer Motion"]
  },
  {
    ...PROCESS_STEPS[3],
    duration: "Weeks 5-8",
    focus: "Production development, testing & optimization",
    lead: "Muhammad Saim",
    checklist: [
      "Write highly-structured, fully documented TypeScript application code",
      "Integrate lightning-fast API layers, state management & caching hooks",
      "Perform unit testing, linting, code-splitting, and package optimization",
      "Conduct strict responsive audits across viewports (320px up to 4K displays)",
      "Connect live database channels, WebSockets, and async background workers"
    ],
    deliverables: ["Production Codebase", "API Integration Layer", "Unit & E2E Test Suite"],
    tools: ["React / Vite", "TypeScript", "Express / Node.js", "Tailwind CSS"]
  },
  {
    ...PROCESS_STEPS[4],
    duration: "Week 9+",
    focus: "Verification, deployment & continuous handover",
    lead: "Muhammad Saim & Faiz Rasool",
    checklist: [
      "Conduct end-to-end user path testing, edge-case checks, and load tests",
      "Deploy code assets to secure cloud providers with container auto-scaling",
      "Set up continuous integration/delivery (CI/CD) pipelines & log alerts",
      "Deliver full source code documentation, admin credentials & IP transfer",
      "Provide post-launch performance monitoring & continuous SLA support"
    ],
    deliverables: ["Live Production Deployment", "Automated CI/CD Pipeline", "Complete IP Handover"],
    tools: ["Google Cloud Run", "GitHub Actions", "Docker", "SLA Monitoring"]
  }
];

export default function Process() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const activeStep = EXTENDED_STEPS[activeStepIdx];

  const handleNext = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveStepIdx((prev) => (prev + 1) % EXTENDED_STEPS.length);
  };

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveStepIdx((prev) => (prev - 1 + EXTENDED_STEPS.length) % EXTENDED_STEPS.length);
  };

  return (
    <section id="process" className="py-24 md:py-32 relative bg-[#0A0A0A] border-b border-white/5 overflow-hidden">
      
      {/* Background radial glow */}
      <div className="absolute left-1/4 bottom-0 w-[450px] h-[450px] rounded-full radial-glow opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Heading */}
        <ScrollReveal variant="fade-up">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-12 h-[1px] bg-accent"></span>
                <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
                  METHODOLOGY
                </span>
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
                Our Development<br />
                <span className="text-white/20 italic font-light">
                  Lifecycles
                </span>
              </h2>
            </div>
            <div className="md:col-span-7 flex items-end">
              <p className="font-sans text-base text-text-muted leading-relaxed max-w-xl">
                We operate an agile design-engineering pipeline. Select any phase below to inspect objectives, milestones, deliverables, and tech stack details.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Responsive Interactive Phase Selector Tabs (Visible on All Screen Sizes) */}
        <ScrollReveal variant="fade-up" delay={0.1}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 border-b border-white/10 pb-6 mb-10">
            {EXTENDED_STEPS.map((step, idx) => {
              const isCurrent = idx === activeStepIdx;
              return (
                <button
                  type="button"
                  key={step.number}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`text-left group focus:outline-none relative p-3 md:p-4 rounded-lg border transition-all duration-300 cursor-pointer ${
                    isCurrent 
                      ? "bg-accent/10 border-accent text-white shadow-lg shadow-accent/5" 
                      : "bg-white/[0.02] border-white/5 text-text-muted hover:border-white/20 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`font-mono text-[10px] md:text-xs tracking-widest uppercase transition-colors ${
                      isCurrent ? "text-accent font-bold" : "text-text-muted"
                    }`}>
                      PHASE {step.number}
                    </span>
                    {isCurrent && (
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
                    )}
                  </div>
                  <span className={`font-display text-base md:text-lg font-bold block tracking-tight transition-colors ${
                    isCurrent ? "text-white" : "text-text-muted group-hover:text-white"
                  }`}>
                    {step.title}
                  </span>
                  
                  {/* Active Indicator Bar */}
                  <span className={`absolute bottom-0 left-2 right-2 h-0.5 rounded-full transition-all duration-300 ${
                    isCurrent ? "bg-accent scale-x-100" : "bg-transparent scale-x-0 group-hover:bg-white/20 group-hover:scale-x-50"
                  }`} />
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Dynamic Detail Card - High Aesthetic */}
        <ScrollReveal variant="scale-up" delay={0.2}>
          <div className="bg-[#111111]/90 border border-white/10 p-6 md:p-12 rounded-xl relative overflow-hidden shadow-2xl backdrop-blur-md">
            
            {/* Subtle grid pattern inside */}
            <div className="absolute inset-0 grid-bg opacity-5 pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
              
              {/* Step Left Block */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-4xl md:text-5xl font-extrabold text-accent bg-accent/10 px-4 py-2 border border-accent/20 rounded-md shadow-inner">
                      {activeStep.number}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] tracking-widest text-accent uppercase font-semibold">
                        PHASE {activeStep.number} OF 05
                      </span>
                      <h3 className="font-display text-2xl md:text-3xl font-extrabold text-text-primary">
                        {activeStep.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="font-sans text-sm md:text-base text-text-primary leading-relaxed border-l-2 border-accent pl-4 mt-1">
                  {activeStep.description}
                </p>

                {/* Scope parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-white/[0.02] border border-white/5 rounded-md">
                  <div className="flex items-center gap-2.5 text-xs font-mono text-text-muted">
                    <Clock className="w-4 h-4 text-accent shrink-0" />
                    <span>Timeline: <strong className="text-white">{activeStep.duration}</strong></span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-mono text-text-muted">
                    <Users className="w-4 h-4 text-accent shrink-0" />
                    <span>Lead: <strong className="text-white">{activeStep.lead.split('&')[0]}</strong></span>
                  </div>
                  <div className="sm:col-span-2 flex items-start gap-2.5 text-xs font-mono text-text-muted pt-2 border-t border-white/5">
                    <ShieldCheck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <span>Focus: <strong className="text-white">{activeStep.focus}</strong></span>
                  </div>
                </div>

                {/* Tech Stack & Tools for Phase */}
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] tracking-widest text-text-muted uppercase flex items-center gap-1.5">
                    <Cpu className="w-3 h-3 text-accent" /> PHASE TECH & TOOLS
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeStep.tools.map((tool) => (
                      <span key={tool} className="font-mono text-[10px] px-2.5 py-1 rounded bg-white/5 border border-white/10 text-white">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* In-Card Phase Navigation Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10 relative z-20">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs uppercase tracking-wider transition-all cursor-pointer bg-white/5 hover:bg-white/10 active:bg-white/20 text-white border border-white/10 active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  <div className="flex gap-1.5">
                    {EXTENDED_STEPS.map((_, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => setActiveStepIdx(i)}
                        aria-label={`Go to Phase ${i + 1}`}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          i === activeStepIdx ? "bg-accent scale-125" : "bg-white/20 hover:bg-white/40"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs uppercase tracking-wider transition-all cursor-pointer bg-accent hover:bg-accent/90 active:bg-accent/80 text-white border border-accent/20 font-semibold active:scale-95 shadow-lg shadow-accent/10"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step Right Block - Complete Checklist & Key Deliverables */}
              <div className="lg:col-span-7 flex flex-col gap-6 bg-white/[0.01] border border-white/5 p-6 md:p-8 rounded-md">
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[10px] tracking-widest text-text-muted uppercase flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" /> PHASE MILESTONE CHECKLIST
                    </span>
                    <span className="font-mono text-[10px] text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                      {activeStep.checklist.length} MILESTONES
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {activeStep.checklist.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-start gap-3 p-2.5 rounded bg-white/[0.01] border border-white/5 hover:border-white/10 transition-colors">
                        <span className="font-mono text-xs font-bold text-accent mt-0.5">0{itemIdx + 1}.</span>
                        <span className="font-sans text-xs md:text-sm text-text-primary leading-relaxed">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Deliverables Box */}
                <div className="pt-4 border-t border-white/5">
                  <span className="font-mono text-[10px] tracking-widest text-text-muted uppercase block mb-3 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-accent" /> KEY PHASE DELIVERABLES
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {activeStep.deliverables.map((deliv, dIdx) => (
                      <div key={dIdx} className="p-2.5 rounded bg-accent/5 border border-accent/15 text-left">
                        <span className="font-mono text-[9px] text-accent block mb-0.5">DELIVERABLE 0{dIdx + 1}</span>
                        <span className="font-sans text-xs text-white font-medium block leading-tight">
                          {deliv}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}

