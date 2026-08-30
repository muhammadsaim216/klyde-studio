export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  imageUrl: string;
  order?: number;
}

export interface ServiceDetail {
  id: string;
  title: string;
  description: string;
  details: string[];
  capabilities: string[];
  techStack: string[];
}

export interface WorkspaceProject {
  id: string;
  clientUid: string;
  name: string;
  brief: string;
  status: "Briefing" | "Development" | "QA" | "Launch";
  progress: number;
  prototypeLink: string;
  deadline: string;
  lastUpdated: string;
}

export interface WorkspaceMessage {
  id: string;
  userUid: string;
  senderName: string;
  senderRole: string;
  message: string;
  timestamp: string;
}

export interface WorkspaceConsultation {
  id: string;
  userUid: string;
  title: string;
  date: string;
  time: string;
  status: "Pending" | "Approved" | "Declined" | "Rescheduled" | "Scheduled";
  clientName?: string;
  clientEmail?: string;
  clientCompany?: string;
  meetLink?: string;
  createdAt?: string;
}

export type RichTextAlign = "left" | "center" | "right" | "justify";

export interface RichTextInlineNode {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
  link?: string;
  fontFamily?: string;
  fontSize?: string;
}

export interface RichTextBlock {
  type: "paragraph" | "heading" | "blockquote" | "code-block" | "unordered-list" | "ordered-list" | "image" | "horizontal-rule";
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  align?: RichTextAlign;
  language?: string;
  url?: string;
  caption?: string;
  children: RichTextInlineNode[];
  items?: string[];
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // Raw Markdown string OR stringified JSON of RichTextBlock[]
  category: string;
  imageUrl: string;
  author: string;
  publishedAt: string;
  readTime: string;
  order?: number;
  status?: "published" | "draft";
  isDraft?: boolean;
}

export type StreamStatus = "Planning" | "Active" | "On Hold" | "Completed" | "Cancelled";
export type ProjectPhase = "Briefing" | "Development" | "QA" | "Launch";

export interface DeliverableStream {
  id: string;
  project_id: string;
  client_id: string;
  title: string;
  description: string;
  status: StreamStatus;
  current_phase: ProjectPhase;
  progress_percentage: number;
  start_date: string;
  target_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface Deliverable {
  id: string;
  stream_id: string;
  title: string;
  description: string;
  status: "Pending" | "Active" | "Completed" | "Cancelled";
  due_date: string;
  sort_order: number;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
}

export type ContactThreadStatus = "open" | "in_progress" | "resolved" | "closed";

export interface ContactThread {
  id: string;
  client_id: string;
  subject: string;
  project_type: string;
  company_name?: string | null;
  status: ContactThreadStatus;
  created_at: string;
  updated_at: string;
  last_message_at: string;
}

export interface ContactMessage {
  id: string;
  thread_id: string;
  sender_id: string;
  sender_role: "client" | "admin";
  message: string;
  created_at: string;
  updated_at: string;
}

