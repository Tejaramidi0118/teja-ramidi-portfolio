import type { ExperienceMode } from '../shared/config/features';
import type { PageId } from '../types/portfolio';

export const SITE_URL = 'https://teja-ramidi-portfolio.pages.dev';
export const OG_IMAGE_URL = `${SITE_URL}/og-preview.png`;

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  breadcrumbName: string;
}

export const ROUTE_SEO: Record<string, RouteSeoMeta> = {
  '/': {
    path: '/',
    title: 'Teja Ramidi | AI & Machine Learning Portfolio',
    description:
      "Explore Teja Ramidi's AI engineering portfolio, featuring machine learning, generative AI, intelligent agents, deep learning projects and an interactive 3D AI Lab.",
    breadcrumbName: 'Home',
  },
  '/classic': {
    path: '/classic',
    title: 'Teja Ramidi | AI Engineer & Machine Learning Portfolio',
    description:
      'Classic portfolio of Teja Ramidi (Ramidi Teja), B.Tech AI student at Amrita Vishwa Vidyapeetham building machine learning, generative AI, and software engineering systems.',
    breadcrumbName: 'Classic Portfolio',
  },
  '/classic/about': {
    path: '/classic/about',
    title: 'About Teja Ramidi | Education, Journey & AI Engineering',
    description:
      'Academic journey of Teja Ramidi from Warangal to Amrita Vishwa Vidyapeetham (B.Tech Artificial Intelligence), open-source GitHub activity, and technical progression.',
    breadcrumbName: 'About',
  },
  '/classic/skills': {
    path: '/classic/skills',
    title: 'Technical Skills | Teja Ramidi — PyTorch, LLMs & Full-Stack AI',
    description:
      'Technical stack of Teja Ramidi spanning PyTorch, PyTorch Geometric, LangChain, FastAPI, React, TypeScript, PostgreSQL, pgvector, and reinforcement learning.',
    breadcrumbName: 'Skills',
  },
  '/classic/projects': {
    path: '/classic/projects',
    title: 'Projects | Teja Ramidi — EchoMind, PhysioGraph, TrustCheck AI & StratDeck',
    description:
      'Featured AI and software engineering projects by Teja Ramidi including EchoMind, PhysioGraph ICU deterioration prediction, Sign Language recognition, TrustCheck AI, StratDeck, and LifeOS.',
    breadcrumbName: 'Projects',
  },
  '/classic/connect': {
    path: '/classic/connect',
    title: 'Contact Teja Ramidi | GitHub, LinkedIn, LeetCode & Email',
    description:
      'Connect with Teja Ramidi via GitHub (@Tejaramidi0118), LinkedIn, LeetCode, or email for AI engineering, machine learning, and software development opportunities.',
    breadcrumbName: 'Connect',
  },
  '/lab': {
    path: '/lab',
    title: "Teja's AI Lab | Interactive 3D AI Research Campus by Teja Ramidi",
    description:
      "Explore Teja Ramidi's interactive 3D AI Research Campus in Three.js with the NEXUS hover robot, 10 specialized AI labs, A* navigation, and project demonstrations.",
    breadcrumbName: 'AI Lab',
  },
};

export function resolveSeoRoute(mode: ExperienceMode, activePage: PageId): RouteSeoMeta {
  if (mode === 'selector') return ROUTE_SEO['/'];
  if (mode === 'lab') return ROUTE_SEO['/lab'];
  if (activePage === 'about') return ROUTE_SEO['/classic/about'];
  if (activePage === 'skills') return ROUTE_SEO['/classic/skills'];
  if (activePage === 'projects') return ROUTE_SEO['/classic/projects'];
  if (activePage === 'contact') return ROUTE_SEO['/classic/connect'];
  return ROUTE_SEO['/classic'];
}
