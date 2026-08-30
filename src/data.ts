export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  imageUrl: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ValueProp {
  title: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

export const PROJECTS: Project[] = [
  {
    id: "nexus-platform",
    title: "Nexus Platform",
    category: "FinTech / Web App",
    description: "A comprehensive financial analytics dashboard engineered for real-time data processing and institutional-grade security. Built with advanced data pipelines and low-latency visualization.",
    technologies: ["React", "TypeScript", "D3.js", "Tailwind CSS", "Node.js"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA8GgbrOerw2z3Ngd2zEmAeYQZ1K8210-Z1kc6OFMPfSPU0i_KE-8tergEEp7Nvf5slUDT7wR4AlNaoZvCMyhxxy7sJqdDEo_A41NwLklqOlHGmI8UEJOyEz-6uEJV1oUTg-_cWTHeG_-vVoa15pIOviCzESeitFGNgW8CfgBnJkVoMurHPzCJ1eEV_Qn4sCtgmYmU2SEYl8eUwAoSLtwlwJOyOWLXFWVUOGrtwUzMm9_29J3fbwuSyhA"
  },
  {
    id: "aeon-logistics",
    title: "Aeon Logistics",
    category: "Enterprise / Custom Software",
    description: "An end-to-end supply chain management suite featuring predictive modeling and automated routing algorithms. Designed for global scale and real-time operational efficiency.",
    technologies: ["Vue.js", "Go", "PostgreSQL", "gRPC", "Docker"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCPg-mSiUknCKDiIoJyB2lWldmWgD47ZjpNLgyvmTnksMaDjztKjFOiG3AvMozhCUqqKNYGILgYPMn5wCgsFNzQ4XYrsHPanCh3A_PVmpIivQvcKggWn0nDt7QCS7JCxAS5KOyQ0Ovp0kQN1on6F3pGsoJM-HKu2WEq4Dcf52BtvvzwxGkBP5U1-M-wurDoVv1bUH5tSXfvuE5o2-HZ2NAqsfuPg4jG78P6Ep34wYIiwbwasKYSdZk2zg"
  },
  {
    id: "vertex-ai-portal",
    title: "Vertex AI Portal",
    category: "AI Platform / Web Application",
    description: "A custom visual playground and modeling portal integrated with deep neural networks for design automation. Optimizes creative workflows with generative intelligence.",
    technologies: ["React", "Python", "PyTorch", "Tailwind CSS", "Vite"],
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"
  }
];

export const SERVICES: Service[] = [
  {
    id: "website-development",
    title: "Website Development",
    description: "High-performance, modern marketing websites built for speed, search optimization, and visual command."
  },
  {
    id: "software-development",
    title: "Software Development",
    description: "Robust backend systems, secure APIs, and highly scalable cloud infrastructure tailored to complex business requirements."
  },
  {
    id: "web-applications",
    title: "Web Applications",
    description: "Complex, interactive web software prioritizing rich state management, fast interactions, and flawless client journeys."
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design",
    description: "Intuitive, high-fidelity interfaces grounded in thorough user research, micro-interactions, and visual storytelling."
  },
  {
    id: "custom-digital-solutions",
    title: "Custom Digital Solutions",
    description: "Bespoke tooling, automation algorithms, and technical systems engineered to tackle highly specific operational challenges."
  }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Discover",
    description: "We deep-dive into your business objectives, technical ecosystem, and user needs to establish a solid strategic foundation."
  },
  {
    number: "02",
    title: "Plan",
    description: "We map out the core system architecture, design tokens, security parameters, and clear milestones for the product roadmap."
  },
  {
    number: "03",
    title: "Design",
    description: "We iterate on spatial layout, premium typography scales, interactive flows, and cohesive design systems that reflect your brand."
  },
  {
    number: "04",
    title: "Build",
    description: "Our engineering leads build with pixel-perfect precision, rigorous type-safety, optimal bundling, and performant state rendering."
  },
  {
    number: "05",
    title: "Launch",
    description: "We run comprehensive QA checklists, end-to-end stress testing, continuous deployment configuration, and secure code handovers."
  }
];

export const VALUE_PROPS: ValueProp[] = [
  {
    title: "Uncompromising Quality",
    description: "We reject typical cookie-cutter systems and generic AI slop. Every layout, transition, and endpoint is carefully crafted for longevity and elite visual appeal."
  },
  {
    title: "Absolute Precision",
    description: "Our design-engineering loop has a zero-tolerance policy for sloppy layout. We mathematically calculate proportions, contrast ratios, and layout flow to establish visual authority."
  },
  {
    title: "Technical Rigor",
    description: "We build systems prepared to handle sudden load, sophisticated integrations, and strict enterprise security compliance. Our codebases are clean, modern, and easily extensible."
  },
  {
    title: "Founder-Led Execution",
    description: "You work directly with Muhammad Saim and Faiz Rasool. We do not hire junior proxies or pass you off to account managers. Elite minds collaborate directly with you on your product."
  }
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Muhammad Saim",
    role: "Co-Founder & Technical Lead",
    bio: "Specialized in core software systems, robust backend design, cloud orchestration, and high-performance engineering."
  },
  {
    name: "Faiz Rasool",
    role: "Co-Founder & Design Principal",
    bio: "Focuses on luxury digital brand systems, premium editorial layouts, user experience engineering, and pixel-perfect UI execution."
  }
];
