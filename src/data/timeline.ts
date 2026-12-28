import { ENABLE_EMERALD_TIMELINE } from '../cinematic/shared/featureFlags';
export { ENABLE_EMERALD_TIMELINE };

export interface TimelineProjectRef {
  label: string;
  projectId?: string;
  repoUrl?: string;
}

export interface TimelineMilestone {
  id: string;
  step: string;
  label: string;
  heading: string;
  subtitle: string;
  description: string;
  visualNote: string;
  theme: 'gold' | 'transition' | 'emerald' | 'convergence';
  align: 'left' | 'right';
  position: [number, number, number];
  specializations?: string[];
  projects?: TimelineProjectRef[];
}

export const timelineMilestones: TimelineMilestone[] = [
  {
    id: 'milestone-01',
    step: '01',
    label: 'MILESTONE 01 — WHERE IT BEGAN',
    heading: 'St. Peter’s Central Public School, Warangal',
    subtitle: 'Secondary School',
    description:
      'Where curiosity for mathematics, logic, and problem solving first took shape—a single golden thread emerging from quiet beginnings.',
    visualNote: 'A single golden energy stream emerging from darkness.',
    theme: 'gold',
    align: 'left',
    position: [0, 0.2, 0],
  },
  {
    id: 'milestone-02',
    step: '02',
    label: 'MILESTONE 02 — BUILDING FOUNDATIONS',
    heading: 'Resonance Junior College, Warangal',
    subtitle: 'Higher Secondary Education',
    description:
      'Strengthening analytical foundations in mathematics, physics, and structured reasoning as the primary stream gathers momentum.',
    visualNote: 'The golden stream becomes stronger and brighter.',
    theme: 'gold',
    align: 'right',
    position: [1.4, -0.35, -7],
  },
  {
    id: 'milestone-03',
    step: '03',
    label: 'MILESTONE 03 — ENTERING ARTIFICIAL INTELLIGENCE',
    heading: 'Amrita Vishwa Vidyapeetham, Amritapuri',
    subtitle: "Bachelor's, Artificial Intelligence",
    description:
      'Stepping formally into Computer Science and Artificial Intelligence, where core theory begins branching into specialized engineering paths.',
    visualNote: 'The primary timeline begins branching into multiple technical specializations.',
    theme: 'transition',
    align: 'left',
    position: [-1.2, 0.45, -14],
    specializations: ['Algorithms & Systems', 'Linear Algebra & Probability', 'Artificial Intelligence'],
  },
  {
    id: 'milestone-04',
    step: '04',
    label: 'MILESTONE 04 — MACHINE LEARNING',
    heading: 'From Classical Models to Perception',
    subtitle: 'Machine Learning, NLP & Computer Vision',
    description:
      'Applying supervised learning, transfer learning, and visual feature extraction to real-world text and gesture recognition problems.',
    visualNote: 'The first emerald branch emerges from the golden timeline.',
    theme: 'emerald',
    align: 'right',
    position: [1.8, 0.9, -21],
    specializations: ['Machine Learning', 'NLP', 'Computer Vision'],
    projects: [
      {
        label: 'Fake News Detection',
        repoUrl: 'https://github.com/Tejaramidi0118/Fake-News-Detection',
      },
      {
        label: 'Sign Language Recognition',
        projectId: 'sign-language-translation',
      },
    ],
  },
  {
    id: 'milestone-05',
    step: '05',
    label: 'MILESTONE 05 — ADVANCED ARTIFICIAL INTELLIGENCE',
    heading: 'Graphs, Self-Play & Multimodal Intelligence',
    subtitle: 'Graph Neural Networks, RL & Multimodal AI',
    description:
      'Developing independent research and engineering branches spanning spatio-temporal physiological graphs, masked self-play RL, and multilingual emotion RAG.',
    visualNote: 'Multiple energy branches develop independently across specializations.',
    theme: 'emerald',
    align: 'left',
    position: [-1.6, -0.4, -28],
    specializations: ['Graph Neural Networks', 'Reinforcement Learning', 'Multimodal AI'],
    projects: [
      { label: 'PhysioGraph', projectId: 'physiograph' },
      { label: 'StratDeck', projectId: 'stratdeck' },
      { label: 'EchoMind', projectId: 'echomind' },
    ],
  },
  {
    id: 'milestone-06',
    step: '06',
    label: 'MILESTONE 06 — GENERATIVE AND AGENTIC AI',
    heading: 'Intelligent Agents & Evidence Systems',
    subtitle: 'LLMs, AI Agents & Evidence Retrieval',
    description:
      'Converging retrieval, deterministic tool orchestration, and multimodal verification into dependable full-stack AI systems.',
    visualNote: 'Emerald branches converge into a luminous energy core.',
    theme: 'convergence',
    align: 'right',
    position: [0, 0.15, -35],
    specializations: ['Large Language Models', 'AI Agents', 'Intelligent Automation', 'Evidence Retrieval'],
    projects: [
      { label: 'TrustCheck AI', projectId: 'trustcheck-ai' },
      {
        label: 'Monday BI Agent',
        repoUrl: 'https://github.com/Tejaramidi0118/monday-bi-agent',
      },
      { label: 'LifeOS', projectId: 'lifeos' },
    ],
  },
];

export const timelineFinale = {
  heading: 'Still evolving.',
  supportingText:
    'Exploring the intersection of machine learning, intelligent agents and real-world applications.',
};
