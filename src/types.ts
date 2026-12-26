export type GalleryImage = { src: string; alt: string };

export type Project = {
  id: number;
  name: string;
  fullName: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  description: string;
  excerpt: string;
  highlights: string[];
  tech: string[];
  language: string | null;
  topics: string[];
  cover: string;
  coverPosition: string;
  gallery: GalleryImage[];
  accent: string;
  repoUrl: string;
  demoUrl: string | null;
  demoLabel: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  createdAt: string;
  featured: boolean;
  order: number;
  curated: boolean;
};

export type ProjectsResponse = {
  username: string;
  syncedAt: string;
  rateRemaining?: string | number | null;
  authenticated?: boolean;
  count: number;
  featuredCount: number;
  libraryCount: number;
  projects: Project[];
  source?: "live" | "fallback";
  notice?: string;
};

export type SkillGroup = {
  id: string;
  title: string;
  summary: string;
  tags: string[];
};

export type Job = {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  bullets: string[];
  tags: string[];
};

export type AgentStep = {
  id: string;
  label: string;
  title: string;
  description: string;
  tools: string[];
  x: number;
  y: number;
};

export type NavItem = { id: string; label: string; index: string };
