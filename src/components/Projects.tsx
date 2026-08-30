import { useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, Project } from "../data";
import ScrollReveal from "./ScrollReveal";
import { fetchProjects, getProjectSlug } from "../lib/db";
import Scroll3DContainer from "./Scroll3DContainer";
import Tilt3DCard from "./Tilt3DCard";

interface ProjectsProps {
  initialProjects?: Project[];
}

export default function Projects({ initialProjects }: ProjectsProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects && initialProjects.length > 0 ? initialProjects : PROJECTS);

  useEffect(() => {
    let active = true;
    fetchProjects().then((data) => {
      if (active && data && data.length > 0) {
        setProjects(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="projects" className="py-24 md:py-32 relative bg-surface border-b border-white/5 overflow-hidden">
      
      {/* Visual background subtle grid layer */}
      <div className="absolute inset-0 grid-bg opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Headline */}
        <ScrollReveal variant="fade-up">
          <div className="mb-20">
            <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase block mb-4">
              FEATURED OUTCOMES
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary">
              Selected Work
            </h1>
            <div className="w-12 h-[2px] bg-accent mt-4" />
          </div>
        </ScrollReveal>

        {/* Portfolio Stream */}
        {projects.length === 0 ? (
          <ScrollReveal variant="fade-up">
            <div className="border border-white/5 bg-[#111]/40 p-12 text-center rounded max-w-xl mx-auto flex flex-col gap-4 items-center">
              <span className="font-mono text-[9px] tracking-[0.2em] text-accent uppercase block">
                CONCURRENT STEALTH DEPLOYMENTS
              </span>
              <p className="font-sans text-xs text-text-muted leading-relaxed">
                Our active build coordinates are currently running under stealth parameters. Login to the Client Portal to inspect live milestone streams, or submit coordinates via the contact dashboard.
              </p>
            </div>
          </ScrollReveal>
        ) : (
          <div className="flex flex-col gap-24 md:gap-36">
            {projects.map((project, index) => {
              const isEven = index % 2 === 0;
              return (
                <div key={project.id} className="w-full">
                  <Scroll3DContainer
                    intensity={0.8}
                  >
                    <div
                      id={`project-${project.id}`}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center"
                    >
                    {/* Image Container - Alternating Sides on Desktop */}
                    <div
                      className={`col-span-12 lg:col-span-7 ${
                        isEven ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <Tilt3DCard maxTilt={6} scaleOnHover={1.01}>
                        <div className="overflow-hidden rounded-md relative group border border-white/10 w-full h-full">
                          {/* Subtle hover gradient veil */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-40 group-hover:opacity-20 transition-opacity duration-500 z-10 pointer-events-none" />
                          <div className="absolute inset-0 bg-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />

                          {/* Portfolio Zoom Image */}
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            width={800}
                            height={450}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-video object-cover transition-transform duration-700 cubic-bezier(0.16, 1, 0.3, 1) group-hover:scale-102"
                          />
                          
                          {/* Visual metadata tag on image */}
                          <div className="absolute top-4 right-4 bg-[#0A0A0B]/85 backdrop-blur-md px-3.5 py-1.5 border border-white/10 rounded-sm z-25">
                            <span className="font-mono text-[10px] tracking-widest text-text-primary uppercase">
                              BUILD 0{index + 1}
                            </span>
                          </div>
                        </div>
                      </Tilt3DCard>
                    </div>

                    {/* Content Details Block */}
                    <ScrollReveal 
                      variant={isEven ? "fade-left" : "fade-right"}
                      className={`col-span-12 lg:col-span-5 flex flex-col justify-center ${
                        isEven ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <span className="font-mono text-[11px] tracking-widest text-accent uppercase block mb-2.5">
                        {project.category}
                      </span>
                      <a href={`/projects/${getProjectSlug(project)}`} className="group">
                        <h3 className="font-display text-3xl md:text-4xl font-extrabold text-text-primary tracking-tight mb-5 group-hover:text-accent transition-colors duration-300">
                          {project.title}
                        </h3>
                      </a>
                      <p className="font-sans text-base text-text-muted leading-relaxed mb-6">
                        {project.description}
                      </p>

                      {/* Technology Tags */}
                      <div className="flex flex-wrap gap-2.5 mb-8">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[10px] tracking-wider text-text-muted bg-white/5 border border-white/5 px-2.5 py-1 rounded-sm hover:border-accent hover:text-text-primary transition-colors"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Visual Action triggers */}
                      <div className="flex flex-wrap items-center gap-6">
                        <a
                          href={`/projects/${getProjectSlug(project)}`}
                          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-widest text-accent hover:underline uppercase font-medium group focus:outline-none focus:ring-1 focus:ring-accent rounded-sm py-1"
                        >
                          View Case Study Details
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                        <a
                          href="/contact"
                          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-widest text-text-muted hover:text-text-primary uppercase font-medium group focus:outline-none rounded-sm py-1"
                        >
                          Discuss Parameters
                        </a>
                      </div>
                    </ScrollReveal>
                  </div>
                </Scroll3DContainer>
              </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
