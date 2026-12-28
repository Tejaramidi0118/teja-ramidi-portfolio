export type PageId = 'home' | 'about' | 'skills' | 'projects' | 'certificates' | 'contact';

export interface PersonalInfo {
  name: string;
  monogram: string;
  location: string;
  headline: string;
  roles: string[];
  heroSupportingText: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  email: string | null;
  resumeUrl: string | null;
  profilePhotoUrl: string | null;
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'leetcode' | 'email';
  label: string;
  url: string;
  handle: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  credential: string;
  logoUrl?: string;
}

export type SkillStatus = 'Applied' | 'Learning';

export interface SkillItem {
  name: string;
  status: SkillStatus;
  context?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  skills: SkillItem[];
}

export type ProjectCategory =
  | 'Generative AI'
  | 'Computer Vision'
  | 'Full-Stack AI'
  | 'Machine Learning'
  | 'Deep Learning'
  | 'Reinforcement Learning'
  | 'Software Engineering'
  | 'Data Engineering';

export type ProjectStatus =
  | 'Live'
  | 'Live & Deployed'
  | 'Research Evaluation'
  | 'Release Candidate'
  | 'In Progress'
  | 'Completed';

export interface ProjectCaseStudy {
  problemStatement: string;
  solution: string;
  keyFeatures: string[];
  architecture: string;
  contribution: string;
  challenges: string;
  results?: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  categories: ProjectCategory[];
  technologies: string[];
  status: ProjectStatus;
  image: string;
  imageAlt: string;
  isConceptualArtwork?: boolean;
  isCollaborative?: boolean;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  disclaimer?: string;
  caseStudy: ProjectCaseStudy;
}

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  updatedAt: string;
}

export interface GitHubStatsData {
  username: string;
  publicRepos: number;
  totalStars: number;
  followers: number;
  topLanguages: Array<{ name: string; count: number; percentage: number }>;
  selectedRepos: GitHubRepoSummary[];
  recentEvents: Array<{
    id: string;
    type: string;
    repo: string;
    createdAt: string;
  }>;
  source: 'live' | 'snapshot';
}
