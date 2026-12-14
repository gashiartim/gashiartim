export const PORTFOLIO_URL = "https://www.artimgashi.dev";

export const profile = {
  login: "gashiartim",
  firstName: "Artim",
  lastName: "Gashi",
  role: "Senior Fullstack Engineer",
  location: "Prishtina, Kosovo",
  tagline: "React, Next.js and AI agents, for teams in Europe and the US.",
  intro:
    "I build web products with React, Next.js and TypeScript, and now AI agents with the Claude API and MCP. Since 2023 I work on the frontend of large sports sites: Serie A, WSL Football and the All Blacks.",
  highlights: ["20+ shipped projects", "Open for new projects"],
  feedUrl: `${PORTFOLIO_URL}/rss.xml`,
  footer: { lead: "Open for new", emphasis: "projects." },
} as const;

export interface ProfileLink {
  label: string;
  url: string;
}

export const links: ProfileLink[] = [
  { label: "Portfolio", url: PORTFOLIO_URL },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/artimgashi" },
  { label: "X", url: "https://x.com/artimgashi_" },
  { label: "CV", url: `${PORTFOLIO_URL}/artim-gashi-cv.pdf` },
];

export interface CaseStudy {
  kind: "case-study";
  title: string;
  client: string;
  description: string;
  tags: string[];
  url: string;
}

export interface OpenSourceProject {
  kind: "open-source";
  title: string;
  repository: string;
  tags: string[];
}

export interface MarketplacePlugin {
  kind: "plugin";
  title: string;
  marketplace: string;
  description: string;
  tags: string[];
  url: string;
}

export type FeaturedProject = CaseStudy | OpenSourceProject | MarketplacePlugin;

export const featuredProjects: FeaturedProject[] = [
  {
    kind: "case-study",
    title: "AdScribe",
    client: "Contract",
    description:
      "An AI co-pilot for recruiters that writes job adverts, parses CVs and creates branded candidate profiles.",
    tags: ["RedwoodJS", "OpenAI", "Azure AI"],
    url: `${PORTFOLIO_URL}/works/adscribe`,
  },
  {
    kind: "case-study",
    title: "MaxSim",
    client: "eSIM store",
    description:
      "Website and shop for an eSIM provider for travelers: plan catalog, coverage map, device check and Paysera checkout.",
    tags: ["Next.js", "TypeScript", "Paysera"],
    url: `${PORTFOLIO_URL}/works/maxsim`,
  },
  {
    kind: "case-study",
    title: "Reliva",
    client: "Own product",
    description:
      "Software for dental clinics to manage patient records, appointments and daily admin work.",
    tags: ["SaaS", "Dental clinics"],
    url: `${PORTFOLIO_URL}/works/reliva`,
  },
  { kind: "open-source", title: "pebble", repository: "pebble", tags: ["macOS", "Ollama"] },
  { kind: "open-source", title: "minipad", repository: "minipad", tags: ["Next.js", "Prisma", "SQLite"] },
  {
    kind: "plugin",
    title: "DevPulse",
    marketplace: "Omarchy plugin · Verified",
    description:
      "Local dev servers, Git context, Docker ports, and resource usage in one keyboard-first dashboard.",
    tags: ["QuickShell", "Bar widget", "Docker"],
    url: "https://plugins.omarchy.org/plugin.html?id=io.github.gashiartim.devpulse",
  },
];

export const stack: { group: string; items: string[] }[] = [
  { group: "Frontend", items: ["React", "Next.js", "Astro", "TypeScript", "React Native"] },
  { group: "Backend", items: ["Node.js", "NestJS", "Supabase", "PostgreSQL"] },
  { group: "AI", items: ["Claude API", "MCP servers"] },
];

export const certification = {
  name: "Claude Certified Developer – Foundations",
  issuer: "Anthropic",
  issued: new Date("2026-12-06"),
  url: "https://www.credly.com/badges/8ed0fdc4-bac0-4536-b981-2d106b675548",
} as const;
