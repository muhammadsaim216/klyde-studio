import { supabase } from "./supabaseClient";
import { PROJECTS, TEAM_MEMBERS, Project, TeamMember } from "../data";
import { WorkspaceProject, WorkspaceConsultation, BlogArticle, PortfolioProject, ContactThread, ContactMessage, ContactThreadStatus } from "../types";

const isServer = typeof window === "undefined";
const safeStorage = {
  getItem: (key: string) => isServer ? null : localStorage.getItem(key),
  setItem: (key: string, val: string) => isServer ? undefined : localStorage.setItem(key, val),
  removeItem: (key: string) => isServer ? undefined : localStorage.removeItem(key)
};

export interface ServiceDetail {
  id: string;
  title: string;
  description: string;
  details: string[];
  capabilities: string[];
  techStack: string[];
}

export const DEFAULT_EXTENDED_SERVICES: ServiceDetail[] = [
  {
    id: "website-development",
    title: "Website Development",
    description: "High-performance, modern marketing websites built for speed, search optimization, and visual command.",
    details: [
      "Ultra-fast loading times with Static Site Generation (SSG)",
      "Technical SEO configuration and Core Web Vitals optimization",
      "Dynamic interactive animations with hardware-accelerated motion",
      "Tailored analytics trackers and lead capture integrations"
    ],
    capabilities: ["Corporate Marketing Sites", "Premium Landing Pages", "Editorial Portals", "Campaign & Product Launches"],
    techStack: ["React / Vite", "Next.js", "Astro", "Tailwind CSS", "Vercel"]
  },
  {
    id: "software-development",
    title: "Software Development",
    description: "Robust backend systems, secure APIs, and highly scalable cloud infrastructure tailored to complex business requirements.",
    details: [
      "Secure RESTful & GraphQL API architectures",
      "Robust relational and non-relational database design",
      "Cloud platform orchestration (GCP, AWS, Supabase)",
      "Microservice separation and low-latency task queues"
    ],
    capabilities: ["Custom Core Backend Engines", "Distributed APIs", "Data Processing Pipelines", "Secure DB Architecture"],
    techStack: ["Go (Golang)", "Node.js / Express", "PostgreSQL", "Docker", "Google Cloud Run"]
  },
  {
    id: "web-applications",
    title: "Web Applications",
    description: "Complex, interactive web software prioritizing rich state management, fast interactions, and flawless client journeys.",
    details: [
      "Single Page Applications (SPAs) with complex routing",
      "Reactive state management and robust client architectures",
      "Real-time bidirectional synchronization with WebSockets",
      "Responsive, adaptive layout systems for desktop, tablet, and mobile"
    ],
    capabilities: ["SaaS Product Platforms", "Interactive Dashboards", "Internal Operations Tools", "Collaborative Canvases"],
    techStack: ["TypeScript", "React", "TanStack Query", "Zustand", "Tailwind v4"]
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design",
    description: "Intuitive, high-fidelity interfaces grounded in thorough user research, micro-interactions, and visual storytelling.",
    details: [
      "User-behavior research and conversion flow diagnostics",
      "Interactive wireframing and high-fidelity clickable prototypes",
      "Premium, cohesive custom design systems with rigorous design tokens",
      "Pixel-perfect handoff files optimized for rapid developer integration"
    ],
    capabilities: ["User Persona Modeling", "Figma High-Fidelity Design", "Custom Vector Brand Assets", "Micro-interaction Tuning"],
    techStack: ["Figma", "Adobe Suite", "Spline (3D)", "Principle"]
  },
  {
    id: "custom-digital-solutions",
    title: "Custom Digital Solutions",
    description: "Bespoke tooling, automation algorithms, and technical systems engineered to tackle highly specific operational challenges.",
    details: [
      "Automated operational workflows and scripting",
      "Legacy system modernization and secure data migrations",
      "Third-party SDK integrations and complex webhook handlers",
      "Custom analytics, automation dashboard builders, and scraping pipelines"
    ],
    capabilities: ["Workflow Automation Scripts", "Legacy Platform Porting", "Custom Tooling Builders", "AI Integrations"],
    techStack: ["Python", "Node.js", "Serverless Functions", "Bash Scripting", "GitHub Actions"]
  }
];

export const DEFAULT_SEED_BLOGS: BlogArticle[] = [
  {
    id: "webgl-shaders-modern-ui",
    title: "Anatomy of High-Performance WebGL Shaders in Luxury UI",
    slug: "webgl-shaders-modern-ui",
    excerpt: "Explore how we harness hardware acceleration, mathematical noise, and custom fragment shaders inside React viewpoints to command visual authority.",
    content: `## Designing for the GPU

In an era saturated with repetitive, low-effort landing page templates and generic UI cliches, establishing a unique brand identity requires an uncompromising approach to engineering. At Klyde, we leverage custom WebGL shaders to create immersive, interactive digital canvases that respond dynamically to human input.

### Why WebGL Matters

Conventional CSS transitions and canvas drawing operates on the CPU, meaning frame rates drop during heavy layout paints. Shaders run directly on the Graphics Processing Unit (GPU), running millions of calculations in parallel to achieve a solid, locked **60fps** fluid motion.

\`\`\`glsl
// Custom fragment shader calculations
#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    float color = sin(st.x * 10.0 + u_time) * 0.5 + 0.5;
    gl_FragColor = vec4(vec3(color, 0.05, 0.3), 1.0);
}
\`\`\`

### Key Architectural Guidelines
1. **Never Overdraw:** Keep canvas viewports strictly bounds-tested.
2. **Debounce Resizing:** Update resolution uniforms only after drag-resizes complete.
3. **Graceful Fallbacks:** Automatically render clean vector backups on browsers where GPU drivers are sandboxed or unavailable.

By treating the screen as a canvas for mathematical artistry, Saim & Faiz Rasool ensure every digital product commands premium authority.`,
    category: "Graphics Engineering",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    author: "Faiz Rasool",
    publishedAt: "2026-08-15T12:00:00.000Z",
    readTime: "4 min read",
    order: 0
  },
  {
    id: "modular-typescript-architectures",
    title: "Why Modular TypeScript Engine Architectures Outlast Cookie-Cutter Templates",
    slug: "modular-typescript-architectures",
    excerpt: "An architectural deep-dive into establishing robust, type-safe data pipelines that scale effortlessly without acquiring technical debt.",
    content: `## The Pitfall of Rapid Templates

Many software houses opt for the lazy path: copy-pasting visual elements, throwing in heavy unoptimized NPM libraries, and relying on loose JS conventions. While this produces a "working" interface in 24 hours, the underlying code is fragile, slow, and impossible to scale.

### Type-Safe Resilience

We approach development with a rigorous **TypeScript-first** mentality. By establishing explicit interfaces, shared data engines, and strict boundaries early, we completely eliminate runtime crashes and unexpected null references.

\`\`\`typescript
export interface SystemState {
  velocity: number;
  status: "active" | "standby" | "faulted";
  coordinates: [number, number];
}

export function transitionState(current: SystemState, input: number): SystemState {
  return {
    ...current,
    velocity: current.velocity + input,
    status: current.velocity + input > 100 ? "faulted" : "active"
  };
}
\`\`\`

### Strategic Leverage

By using a single, unified type schema (such as our shared \`types.ts\` model), both client dashboards and public portfolios pull from a single source of truth. When Saim modifies the database schema, compilation catches structural mismatches instantly — guaranteeing seamless production upgrades.`,
    category: "Backend & Systems",
    imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    author: "Muhammad Saim",
    publishedAt: "2026-08-20T10:30:00.000Z",
    readTime: "6 min read",
    order: 1
  }
];

export async function fetchServices(): Promise<ServiceDetail[]> {
  let remoteServices: ServiceDetail[] = [];
  try {
    const { data, error } = await supabase
      .from("public_services")
      .select("*");

    if (!error && data && data.length > 0) {
      remoteServices = data as ServiceDetail[];
    }
  } catch (err) {
    console.error("Error fetching services from Supabase:", err);
  }

  const baseList = remoteServices.length > 0 ? remoteServices : DEFAULT_EXTENDED_SERVICES;

  // Filter out locally deleted services
  const deleted = safeStorage.getItem("klyde_deleted_services");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = baseList.filter(s => !deletedList.includes(s.id));

  // Merge locally added or updated services
  const local = safeStorage.getItem("klyde_custom_services");
  if (local) {
    const localList: ServiceDetail[] = JSON.parse(local);
    localList.forEach(localService => {
      const idx = filteredList.findIndex(s => s.id === localService.id);
      if (idx > -1) {
        filteredList[idx] = localService;
      } else {
        filteredList.push(localService);
      }
    });
  }

  const orderMap = DEFAULT_EXTENDED_SERVICES.reduce<Record<string, number>>((acc, s, idx) => {
    acc[s.id] = idx;
    return acc;
  }, {});
  return filteredList.sort((a, b) => (orderMap[a.id] ?? 99) - (orderMap[b.id] ?? 99));
}

export function getProjectSlug(project: { id: string; title: string; slug?: string }): string {
  if (project.slug) return project.slug;
  if (project.id && !project.id.startsWith("proj_") && !project.id.startsWith("pub_") && !project.id.startsWith("custom_")) {
    return project.id;
  }
  return (
    project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || project.id
  );
}

export async function fetchProjects(): Promise<Project[]> {
  let remoteProjects: Project[] = [];
  try {
    const { data, error } = await supabase
      .from("public_projects")
      .select("*")
      .order("order", { ascending: true });

    if (!error && data && data.length > 0) {
      remoteProjects = data as Project[];
    }
  } catch (err) {
    console.error("Error fetching public projects from Supabase:", err);
  }

  const baseList = remoteProjects;

  // Filter out locally deleted public projects
  const deleted = safeStorage.getItem("klyde_deleted_public_projects");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = baseList.filter(p => !deletedList.includes(p.id));

  // Merge local overrides
  const local = safeStorage.getItem("klyde_custom_public_projects");
  if (local) {
    const localList: Project[] = JSON.parse(local);
    localList.forEach(localProj => {
      const idx = filteredList.findIndex(p => p.id === localProj.id);
      if (idx > -1) {
        filteredList[idx] = localProj;
      } else {
        filteredList.push(localProj);
      }
    });
  }

  if (filteredList.length === 0) {
    return PROJECTS;
  }

  return filteredList;
}

export async function fetchTeam(): Promise<TeamMember[]> {
  let remoteTeam: TeamMember[] = [];
  try {
    const { data, error } = await supabase
      .from("public_team")
      .select("*")
      .order("order", { ascending: true });

    if (!error && data && data.length > 0) {
      remoteTeam = data as TeamMember[];
    }
  } catch (err) {
    console.error("Error fetching public team from Supabase:", err);
  }

  const baseList = remoteTeam.length > 0 ? remoteTeam : TEAM_MEMBERS;

  // Filter out locally deleted team members
  const deleted = safeStorage.getItem("klyde_deleted_public_team");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = baseList.filter(t => !deletedList.includes(t.name.toLowerCase().replace(/[^a-z0-9]/g, "-")));

  return filteredList;
}

export async function addService(service: ServiceDetail): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_services")
      .insert(service);
    if (error) throw error;
  } catch (err: any) {
    console.warn("Supabase addService failed (e.g. RLS). Storing in local overrides:", err);
    const local = localStorage.getItem("klyde_custom_services");
    const list: ServiceDetail[] = local ? JSON.parse(local) : [];
    const filtered = list.filter(s => s.id !== service.id);
    filtered.push(service);
    localStorage.setItem("klyde_custom_services", JSON.stringify(filtered));
  }
}

export async function updateService(serviceId: string, serviceUpdate: Partial<ServiceDetail>): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_services")
      .update(serviceUpdate)
      .eq("id", serviceId);
    if (error) throw error;
  } catch (err: any) {
    console.warn("Supabase updateService failed (e.g. RLS). Storing in local overrides:", err);
  }

  const local = localStorage.getItem("klyde_custom_services");
  const list: ServiceDetail[] = local ? JSON.parse(local) : [];
  const existingIndex = list.findIndex(s => s.id === serviceId);
  if (existingIndex > -1) {
    list[existingIndex] = { ...list[existingIndex], ...serviceUpdate };
    localStorage.setItem("klyde_custom_services", JSON.stringify(list));
  } else {
    const def = DEFAULT_EXTENDED_SERVICES.find(s => s.id === serviceId);
    if (def) {
      list.push({ ...def, ...serviceUpdate });
      localStorage.setItem("klyde_custom_services", JSON.stringify(list));
    }
  }
}

export async function deleteService(serviceId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_services")
      .delete()
      .eq("id", serviceId);
    if (error) throw error;
  } catch (err: any) {
    console.warn("Supabase deleteService failed (e.g. RLS). Updating local overrides:", err);
  }

  const deleted = localStorage.getItem("klyde_deleted_services");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  if (!deletedList.includes(serviceId)) {
    deletedList.push(serviceId);
    localStorage.setItem("klyde_deleted_services", JSON.stringify(deletedList));
  }

  const local = localStorage.getItem("klyde_custom_services");
  if (local) {
    const list: ServiceDetail[] = JSON.parse(local);
    localStorage.setItem("klyde_custom_services", JSON.stringify(list.filter(s => s.id !== serviceId)));
  }
}

export async function resetServicesToDefault(): Promise<void> {
  try {
    const { error: delError } = await supabase
      .from("public_services")
      .delete()
      .neq("id", "none");
    if (delError) throw delError;
  } catch (err) {
    console.warn("Supabase reset deletion blocked by RLS:", err);
  }

  try {
    const { error: insError } = await supabase
      .from("public_services")
      .insert(DEFAULT_EXTENDED_SERVICES);
    if (insError) throw insError;
  } catch (err) {
    console.warn("Supabase reset insertion blocked by RLS:", err);
  }

  localStorage.removeItem("klyde_custom_services");
  localStorage.removeItem("klyde_deleted_services");
}

export async function addPublicProject(project: PortfolioProject): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_projects")
      .insert(project);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase addPublicProject failed (RLS). Saving locally:", err);
    const local = localStorage.getItem("klyde_custom_public_projects");
    const list: any[] = local ? JSON.parse(local) : [];
    const filtered = list.filter(p => p.id !== project.id);
    filtered.push(project);
    localStorage.setItem("klyde_custom_public_projects", JSON.stringify(filtered));
  }
}

export async function updatePublicProject(projectId: string, update: Partial<PortfolioProject>): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_projects")
      .update(update)
      .eq("id", projectId);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase updatePublicProject failed (RLS). Saving locally:", err);
  }

  const local = localStorage.getItem("klyde_custom_public_projects");
  const list: any[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex(p => p.id === projectId);
  if (idx > -1) {
    list[idx] = { ...list[idx], ...update };
    localStorage.setItem("klyde_custom_public_projects", JSON.stringify(list));
  } else {
    const def = PROJECTS.find(p => p.id === projectId);
    if (def) {
      list.push({ ...def, ...update });
      localStorage.setItem("klyde_custom_public_projects", JSON.stringify(list));
    }
  }
}

export async function deletePublicProject(projectId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("public_projects")
      .delete()
      .eq("id", projectId);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase deletePublicProject failed (RLS). Saving locally:", err);
  }

  const deleted = localStorage.getItem("klyde_deleted_public_projects");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  if (!deletedList.includes(projectId)) {
    deletedList.push(projectId);
    localStorage.setItem("klyde_deleted_public_projects", JSON.stringify(deletedList));
  }

  const local = localStorage.getItem("klyde_custom_public_projects");
  if (local) {
    const list: any[] = JSON.parse(local);
    localStorage.setItem("klyde_custom_public_projects", JSON.stringify(list.filter(p => p.id !== projectId)));
  }
}

export async function fetchClientProjects(): Promise<WorkspaceProject[]> {
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("lastUpdated", { ascending: false });

    if (!error && data) {
      return data as WorkspaceProject[];
    }
  } catch (error) {
    console.error("Error fetching client projects from Supabase:", error);
  }
  return [];
}

export async function updateClientProject(id: string, update: Partial<WorkspaceProject>): Promise<void> {
  const { error } = await supabase
    .from("projects")
    .update({
      ...update,
      lastUpdated: new Date().toISOString()
    })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteClientProject(id: string): Promise<void> {
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function fetchConsultationsAll(): Promise<WorkspaceConsultation[]> {
  try {
    const { data, error } = await supabase
      .from("consultations")
      .select("*");

    if (!error && data) {
      return (data as WorkspaceConsultation[]).sort((a, b) => 
        b.createdAt?.localeCompare(a.createdAt || "") || a.date.localeCompare(b.date)
      );
    }
  } catch (error) {
    console.error("Error fetching consultations from Supabase:", error);
  }
  return [];
}

export async function updateConsultation(id: string, update: Partial<WorkspaceConsultation>): Promise<void> {
  const { error } = await supabase
    .from("consultations")
    .update(update)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteConsultation(id: string): Promise<void> {
  const { error } = await supabase
    .from("consultations")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export function getBlogSlug(blog: { id: string; title: string; slug?: string }): string {
  if (blog.slug) return blog.slug;
  if (blog.id && !blog.id.startsWith("blog_") && !blog.id.startsWith("custom_")) {
    return blog.id;
  }
  return (
    blog.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || blog.id
  );
}

export async function fetchBlogs(): Promise<BlogArticle[]> {
  let remoteBlogs: BlogArticle[] = [];
  let isFetchedSuccessfully = false;

  const isPlaceholder = !(import.meta as any).env.VITE_SUPABASE_URL || (import.meta as any).env.VITE_SUPABASE_URL.includes("placeholder-project-ref");

  if (!isPlaceholder) {
    try {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .order("order", { ascending: true });

      if (!error) {
        isFetchedSuccessfully = true;
        if (data) {
          remoteBlogs = data as BlogArticle[];
        }
      } else {
        console.warn("Supabase fetch blogs returned error:", error);
      }
    } catch (error) {
      console.error("Error fetching blogs from Supabase:", error);
    }
  }

  // If successfully fetched from DB, we trust the DB (even if empty, i.e. 0 blogs).
  // If the DB is NOT configured or fetch failed, we fall back to seed blogs.
  const baseList = isFetchedSuccessfully ? remoteBlogs : DEFAULT_SEED_BLOGS;

  const deleted = safeStorage.getItem("klyde_deleted_blogs");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = baseList.filter(b => !deletedList.includes(b.id));

  const local = safeStorage.getItem("klyde_custom_blogs");
  if (local) {
    const localList: BlogArticle[] = JSON.parse(local);
    localList.forEach(localBlog => {
      const idx = filteredList.findIndex(b => b.id === localBlog.id);
      if (idx > -1) {
        filteredList[idx] = localBlog;
      } else {
        filteredList.push(localBlog);
      }
    });
  }

  // Only fall back to seed blogs if we were unable to successfully query the DB AND the resulting list is empty
  if (filteredList.length === 0 && !isFetchedSuccessfully) {
    return DEFAULT_SEED_BLOGS;
  }

  return filteredList;
}

export async function fetchPublishedBlogs(): Promise<BlogArticle[]> {
  const blogs = await fetchBlogs();
  return blogs.filter(
    (b) => b.status !== "draft" && b.isDraft !== true && (b as any).published !== false
  );
}

export async function addBlog(blog: BlogArticle): Promise<void> {
  try {
    const { error } = await supabase
      .from("blogs")
      .insert(blog);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase addBlog failed (RLS). Saving locally:", err);
    const local = localStorage.getItem("klyde_custom_blogs");
    const list: BlogArticle[] = local ? JSON.parse(local) : [];
    const filtered = list.filter(b => b.id !== blog.id);
    filtered.push(blog);
    localStorage.setItem("klyde_custom_blogs", JSON.stringify(filtered));
  }
}

export async function updateBlog(blogId: string, update: Partial<BlogArticle>): Promise<void> {
  try {
    const { error } = await supabase
      .from("blogs")
      .update(update)
      .eq("id", blogId);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase updateBlog failed (RLS). Saving locally:", err);
  }

  const local = localStorage.getItem("klyde_custom_blogs");
  const list: BlogArticle[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex(b => b.id === blogId);
  if (idx > -1) {
    list[idx] = { ...list[idx], ...update };
    localStorage.setItem("klyde_custom_blogs", JSON.stringify(list));
  } else {
    const def = DEFAULT_SEED_BLOGS.find(b => b.id === blogId);
    if (def) {
      list.push({ ...def, ...update });
      localStorage.setItem("klyde_custom_blogs", JSON.stringify(list));
    } else if (update.title && update.content) {
      list.push({
        id: blogId,
        title: update.title,
        slug: update.slug || blogId,
        excerpt: update.excerpt || "",
        content: update.content,
        category: update.category || "Technology",
        imageUrl: update.imageUrl || "",
        author: update.author || "Faiz Rasool",
        publishedAt: update.publishedAt || new Date().toISOString(),
        readTime: update.readTime || "5 min read"
      });
      localStorage.setItem("klyde_custom_blogs", JSON.stringify(list));
    }
  }
}

export async function deleteBlog(blogId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("blogs")
      .delete()
      .eq("id", blogId);
    if (error) throw error;
  } catch (err) {
    console.warn("Supabase deleteBlog failed (RLS). Saving locally:", err);
  }

  const deleted = localStorage.getItem("klyde_deleted_blogs");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  if (!deletedList.includes(blogId)) {
    deletedList.push(blogId);
    localStorage.setItem("klyde_deleted_blogs", JSON.stringify(deletedList));
  }

  const local = localStorage.getItem("klyde_custom_blogs");
  if (local) {
    const list: BlogArticle[] = JSON.parse(local);
    localStorage.setItem("klyde_custom_blogs", JSON.stringify(list.filter(b => b.id !== blogId)));
  }
}

// Seed Supabase tables automatically if they are empty
export async function seedFirestoreIfEmpty() {
  try {
    // 1. Seed public_services
    const { data: servs, error: servsErr } = await supabase
      .from("public_services")
      .select("id")
      .limit(1);

    if (!servsErr && (!servs || servs.length === 0)) {
      console.log("Seeding public_services table in Supabase...");
      const { error: insErr } = await supabase
        .from("public_services")
        .insert(DEFAULT_EXTENDED_SERVICES);
      if (insErr) {
        console.warn("Seeding public_services to Supabase was restricted by RLS. App will run seamlessly via hybrid local fallbacks:", insErr.message);
      }
    }

    // 2. Clear and disable seeding public_projects with mock data
    try {
      await supabase
        .from("public_projects")
        .delete()
        .in("id", ["nexus-platform", "aeon-logistics", "vertex-ai-portal"]);
    } catch (e) {
      console.warn("Could not delete mock public projects from database:", e);
    }

    // 3. Seed public_team
    const { data: team, error: teamErr } = await supabase
      .from("public_team")
      .select("id")
      .limit(1);

    if (!teamErr && (!team || team.length === 0)) {
      console.log("Seeding public_team table in Supabase...");
      const mappedTeam = TEAM_MEMBERS.map((t, idx) => ({
        id: t.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        name: t.name,
        role: t.role,
        bio: t.bio,
        imageUrl: idx === 0 
          ? "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80" 
          : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
        order: idx
      }));
      const { error: insErr } = await supabase
        .from("public_team")
        .insert(mappedTeam);
      if (insErr) {
        console.warn("Seeding public_team to Supabase was restricted by RLS. App will run seamlessly via hybrid local fallbacks:", insErr.message);
      }
    }

    // 4. Clear and disable seeding blogs with mock data
    try {
      await supabase
        .from("blogs")
        .delete()
        .in("id", ["webgl-shaders-modern-ui", "modular-typescript-architectures"]);
    } catch (e) {
      console.warn("Could not delete mock blogs from database:", e);
    }

  } catch (err) {
    console.warn("Exception during Supabase auto-seeding:", err);
  }
}

// ==========================================
// KLYDE DELIVERABLE STREAMS & DELIVERABLES CRUD
// ==========================================

export async function fetchAllUsers(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("email");
    if (!error && data) {
      return data;
    }
  } catch (err) {
    console.error("Error fetching users from Supabase:", err);
  }
  return [];
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isValidUUID(str?: string | null): boolean {
  return typeof str === "string" && UUID_REGEX.test(str);
}

export function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function fetchDeliverableStreams(clientId?: string): Promise<any[]> {
  let remoteStreams: any[] = [];
  try {
    let query = supabase.from("deliverable_streams").select("*");
    if (clientId) {
      query = query.eq("client_id", clientId);
    }
    const { data, error } = await query.order("created_at", { ascending: false });
    if (!error && data) {
      remoteStreams = data;
    }
  } catch (err) {
    console.error("Error fetching deliverable streams:", err);
  }

  const deleted = safeStorage.getItem("klyde_deleted_deliverable_streams");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = remoteStreams.filter(s => !deletedList.includes(s.id));

  const local = safeStorage.getItem("klyde_custom_deliverable_streams");
  if (local) {
    const localList: any[] = JSON.parse(local);
    localList.forEach(localStream => {
      if (!clientId || localStream.client_id === clientId) {
        const idx = filteredList.findIndex(s => s.id === localStream.id);
        if (idx > -1) {
          filteredList[idx] = localStream;
        } else {
          filteredList.unshift(localStream);
        }
      }
    });
  }
  return filteredList;
}

export async function addDeliverableStream(stream: any): Promise<any> {
  const streamId = isValidUUID(stream?.id) ? stream.id : generateUUID();
  const newStream = {
    ...stream,
    id: streamId,
    created_at: stream.created_at || new Date().toISOString()
  };

  if (isValidUUID(newStream.id)) {
    try {
      const { data, error } = await supabase
        .from("deliverable_streams")
        .insert([newStream])
        .select();
      if (error) {
        console.warn("Supabase insert stream policy warning/error, saving locally:", error.message || error);
      } else if (data && data[0]) {
        return data[0];
      }
    } catch (err) {
      console.warn("Error inserting deliverable stream to Supabase, saving locally:", err);
    }
  }

  const local = safeStorage.getItem("klyde_custom_deliverable_streams");
  const list: any[] = local ? JSON.parse(local) : [];
  list.unshift(newStream);
  safeStorage.setItem("klyde_custom_deliverable_streams", JSON.stringify(list));
  return newStream;
}

export async function updateDeliverableStream(id: string, update: any): Promise<void> {
  if (isValidUUID(id)) {
    try {
      const { error } = await supabase
        .from("deliverable_streams")
        .update(update)
        .eq("id", id);
      if (error) {
        console.warn("Supabase update stream policy warning/error, updating locally:", error.message || error);
      }
    } catch (err) {
      console.warn("Error updating deliverable stream in Supabase, updating locally:", err);
    }
  }

  const local = safeStorage.getItem("klyde_custom_deliverable_streams");
  let list: any[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex(s => s.id === id);
  if (idx > -1) {
    list[idx] = { ...list[idx], ...update };
  } else {
    list.push({ id, ...update });
  }
  safeStorage.setItem("klyde_custom_deliverable_streams", JSON.stringify(list));
}

export async function deleteDeliverableStream(id: string): Promise<void> {
  if (isValidUUID(id)) {
    try {
      const { error } = await supabase
        .from("deliverable_streams")
        .delete()
        .eq("id", id);
      if (error) {
        console.warn("Supabase delete stream warning/error, recording local delete:", error.message || error);
      }
    } catch (err) {
      console.warn("Error deleting deliverable stream in Supabase:", err);
    }
  }

  const deleted = safeStorage.getItem("klyde_deleted_deliverable_streams");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  if (!deletedList.includes(id)) {
    deletedList.push(id);
    safeStorage.setItem("klyde_deleted_deliverable_streams", JSON.stringify(deletedList));
  }

  const local = safeStorage.getItem("klyde_custom_deliverable_streams");
  if (local) {
    const list: any[] = JSON.parse(local);
    safeStorage.setItem("klyde_custom_deliverable_streams", JSON.stringify(list.filter(s => s.id !== id)));
  }
}

export async function fetchDeliverables(streamId: string): Promise<any[]> {
  let remoteDeliverables: any[] = [];
  if (isValidUUID(streamId)) {
    try {
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .eq("stream_id", streamId)
        .order("sort_order", { ascending: true });
      if (!error && data) {
        remoteDeliverables = data;
      }
    } catch (err) {
      console.error("Error fetching deliverables:", err);
    }
  }

  const deleted = safeStorage.getItem("klyde_deleted_deliverables");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  let filteredList = remoteDeliverables.filter(d => !deletedList.includes(d.id));

  const local = safeStorage.getItem("klyde_custom_deliverables");
  if (local) {
    const localList: any[] = JSON.parse(local);
    localList.forEach(localItem => {
      if (localItem.stream_id === streamId) {
        const idx = filteredList.findIndex(d => d.id === localItem.id);
        if (idx > -1) {
          filteredList[idx] = localItem;
        } else {
          filteredList.push(localItem);
        }
      }
    });
  }

  return filteredList.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function addDeliverable(deliverable: any): Promise<any> {
  const itemId = isValidUUID(deliverable?.id) ? deliverable.id : generateUUID();
  const newItem = {
    ...deliverable,
    id: itemId,
    created_at: deliverable.created_at || new Date().toISOString()
  };

  if (isValidUUID(newItem.id) && isValidUUID(newItem.stream_id)) {
    try {
      const { data, error } = await supabase
        .from("deliverables")
        .insert([newItem])
        .select();
      if (error) {
        console.warn("Supabase insert deliverable policy warning/error, saving locally:", error.message || error);
      } else if (data && data[0]) {
        return data[0];
      }
    } catch (err) {
      console.warn("Error inserting deliverable to Supabase, saving locally:", err);
    }
  }

  const local = safeStorage.getItem("klyde_custom_deliverables");
  const list: any[] = local ? JSON.parse(local) : [];
  list.push(newItem);
  safeStorage.setItem("klyde_custom_deliverables", JSON.stringify(list));
  return newItem;
}

export async function updateDeliverable(id: string, update: any): Promise<void> {
  if (isValidUUID(id)) {
    try {
      const { error } = await supabase
        .from("deliverables")
        .update(update)
        .eq("id", id);
      if (error) {
        console.warn("Supabase update deliverable policy warning/error, updating locally:", error.message || error);
      }
    } catch (err) {
      console.warn("Error updating deliverable in Supabase, updating locally:", err);
    }
  }

  const local = safeStorage.getItem("klyde_custom_deliverables");
  let list: any[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex(d => d.id === id);
  if (idx > -1) {
    list[idx] = { ...list[idx], ...update };
  } else {
    list.push({ id, ...update });
  }
  safeStorage.setItem("klyde_custom_deliverables", JSON.stringify(list));
}

export async function deleteDeliverable(id: string): Promise<void> {
  if (isValidUUID(id)) {
    try {
      const { error } = await supabase
        .from("deliverables")
        .delete()
        .eq("id", id);
      if (error) {
        console.warn("Supabase delete deliverable warning/error, recording local delete:", error.message || error);
      }
    } catch (err) {
      console.warn("Error deleting deliverable in Supabase:", err);
    }
  }

  const deleted = safeStorage.getItem("klyde_deleted_deliverables");
  const deletedList: string[] = deleted ? JSON.parse(deleted) : [];
  if (!deletedList.includes(id)) {
    deletedList.push(id);
    safeStorage.setItem("klyde_deleted_deliverables", JSON.stringify(deletedList));
  }

  const local = safeStorage.getItem("klyde_custom_deliverables");
  if (local) {
    const list: any[] = JSON.parse(local);
    safeStorage.setItem("klyde_custom_deliverables", JSON.stringify(list.filter(d => d.id !== id)));
  }
}

export async function ensureUserRecordExists(
  uid: string,
  email: string,
  displayName: string,
  companyName: string = ""
): Promise<void> {
  try {
    const { data: existingUser } = await supabase
      .from("users")
      .select("uid")
      .eq("uid", uid)
      .maybeSingle();

    if (!existingUser) {
      await supabase.from("users").insert({
        uid,
        email,
        displayName: displayName || email.split("@")[0],
        companyName: companyName || "",
        role: "client",
        createdAt: new Date().toISOString()
      });
    }
  } catch (err) {
    console.warn("Could not check/insert user profile in users table:", err);
  }
}

export async function createContactSubmission(
  clientId: string,
  clientName: string,
  clientEmail: string,
  companyName: string,
  projectType: string,
  messageText: string
): Promise<{ threadId: string; success: boolean; error?: string }> {
  try {
    // 1. Ensure client user profile exists in users table to respect foreign key constraint
    await ensureUserRecordExists(clientId, clientEmail, clientName, companyName);

    const now = new Date().toISOString();
    const subject = `${projectType} — Inquiry from ${clientName}`;

    // 2. Insert thread into contact_threads
    const { data: threadData, error: threadErr } = await supabase
      .from("contact_threads")
      .insert({
        client_id: clientId,
        subject,
        project_type: projectType,
        company_name: companyName || null,
        status: "open",
        created_at: now,
        updated_at: now,
        last_message_at: now
      })
      .select("*")
      .single();

    if (threadErr) {
      console.error("Supabase contact_threads insert error:", threadErr);
      throw threadErr;
    }

    // 3. Insert initial message into contact_messages
    const { data: msgData, error: msgErr } = await supabase
      .from("contact_messages")
      .insert({
        thread_id: threadData.id,
        sender_id: clientId,
        sender_role: "client",
        message: messageText.trim(),
        created_at: now,
        updated_at: now
      })
      .select("*")
      .single();

    if (msgErr) {
      console.error("Supabase contact_messages insert error:", msgErr);
      throw msgErr;
    }

    return { threadId: threadData.id, success: true };
  } catch (err: any) {
    console.error("Error creating contact submission in Supabase:", err);
    return {
      threadId: "",
      success: false,
      error: err.message || "Failed to transmit coordinates to database."
    };
  }
}

export async function fetchContactThreadsAll(): Promise<(ContactThread & { client?: any })[]> {
  try {
    const { data: threads, error } = await supabase
      .from("contact_threads")
      .select("*")
      .order("last_message_at", { ascending: false });

    if (error) {
      console.warn("Error fetching contact_threads from Supabase:", error);
      return [];
    }

    if (!threads || threads.length === 0) return [];

    // Fetch user profiles to enrich client info
    const clientIds = Array.from(new Set(threads.map(t => t.client_id).filter(Boolean)));
    let usersMap: Record<string, any> = {};

    if (clientIds.length > 0) {
      const { data: usersData } = await supabase
        .from("users")
        .select("*")
        .in("uid", clientIds);

      if (usersData) {
        usersData.forEach(u => {
          usersMap[u.uid] = u;
        });
      }
    }

    return threads.map(t => ({
      ...t,
      client: usersMap[t.client_id] || { displayName: "Client", email: "N/A" }
    }));
  } catch (err) {
    console.error("Failed to fetch contact threads:", err);
    return [];
  }
}

export async function fetchContactThreadsForClient(clientId: string): Promise<ContactThread[]> {
  try {
    const { data: threads, error } = await supabase
      .from("contact_threads")
      .select("*")
      .eq("client_id", clientId)
      .order("last_message_at", { ascending: false });

    if (error) {
      console.warn("Error fetching client contact_threads from Supabase:", error);
      return [];
    }

    return threads || [];
  } catch (err) {
    console.error("Failed to fetch client contact threads:", err);
    return [];
  }
}

export async function fetchContactMessages(threadId: string): Promise<(ContactMessage & { sender?: any })[]> {
  try {
    const { data: messages, error } = await supabase
      .from("contact_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (error) {
      console.warn("Error fetching contact_messages from Supabase:", error);
      return [];
    }

    if (!messages || messages.length === 0) return [];

    const senderIds = Array.from(new Set(messages.map(m => m.sender_id).filter(Boolean)));
    let usersMap: Record<string, any> = {};

    if (senderIds.length > 0) {
      const { data: usersData } = await supabase
        .from("users")
        .select("*")
        .in("uid", senderIds);

      if (usersData) {
        usersData.forEach(u => {
          usersMap[u.uid] = u;
        });
      }
    }

    return messages.map(m => ({
      ...m,
      sender: usersMap[m.sender_id] || {
        displayName: m.sender_role === "admin" ? "Studio Administrator" : "Client User",
        email: ""
      }
    }));
  } catch (err) {
    console.error("Failed to fetch contact messages:", err);
    return [];
  }
}

export async function sendContactMessage(
  threadId: string,
  senderId: string,
  senderRole: "client" | "admin",
  messageText: string
): Promise<{ success: boolean; message?: ContactMessage; error?: string }> {
  try {
    const now = new Date().toISOString();

    const { data: msgData, error: msgErr } = await supabase
      .from("contact_messages")
      .insert({
        thread_id: threadId,
        sender_id: senderId,
        sender_role: senderRole,
        message: messageText.trim(),
        created_at: now,
        updated_at: now
      })
      .select("*")
      .single();

    if (msgErr) {
      console.error("Supabase sendContactMessage error:", msgErr);
      throw msgErr;
    }

    // Update thread last_message_at & updated_at explicitly (in addition to database trigger)
    await supabase
      .from("contact_threads")
      .update({
        last_message_at: now,
        updated_at: now
      })
      .eq("id", threadId);

    return { success: true, message: msgData };
  } catch (err: any) {
    console.error("Error sending message in Supabase:", err);
    return { success: false, error: err.message || "Failed to post message." };
  }
}

export async function updateContactThreadStatus(
  threadId: string,
  status: ContactThreadStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("contact_threads")
      .update({
        status,
        updated_at: now
      })
      .eq("id", threadId);

    if (error) {
      console.error("Error updating contact_threads status:", error);
      throw error;
    }

    return { success: true };
  } catch (err: any) {
    console.error("Failed to update thread status:", err);
    return { success: false, error: err.message || "Status update failed." };
  }
}

export async function updateContactThread(
  threadId: string,
  updates: Partial<ContactThread>
): Promise<{ success: boolean; error?: string }> {
  try {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("contact_threads")
      .update({
        ...updates,
        updated_at: now
      })
      .eq("id", threadId);

    if (error) {
      console.error("Error updating contact_thread:", error);
      throw error;
    }

    return { success: true };
  } catch (err: any) {
    console.error("Failed to update thread:", err);
    return { success: false, error: err.message || "Thread update failed." };
  }
}

export async function deleteContactThread(threadId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Delete messages first just in case cascading FK is disabled
    await supabase.from("contact_messages").delete().eq("thread_id", threadId);
    
    const { error } = await supabase
      .from("contact_threads")
      .delete()
      .eq("id", threadId);

    if (error) {
      console.error("Error deleting contact_threads record:", error);
      throw error;
    }

    return { success: true };
  } catch (err: any) {
    console.error("Failed to delete contact thread:", err);
    return { success: false, error: err.message || "Deletion failed." };
  }
}



