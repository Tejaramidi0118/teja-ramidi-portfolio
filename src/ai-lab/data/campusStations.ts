export type StationId =
  | 'central-command'
  | 'nlp-lab'
  | 'verification-lab'
  | 'vision-lab'
  | 'healthcare-lab'
  | 'rl-arena'
  | 'agentic-lab'
  | 'drone-lab'
  | 'mlops-station'
  | 'comms-center';

export type ExperimentId =
  | 'echomind'
  | 'trustcheck'
  | 'fakenews'
  | 'signlanguage'
  | 'physiograph'
  | 'stratdeck'
  | 'mondaybi'
  | 'drone'
  | 'mlops'
  | 'lifeos';

export interface CampusStation {
  id: StationId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  position: [number, number, number];
  interactionPoint: [number, number, number];
  buildingRadius: number;
  accentColor: string;
  projectIds: string[];
  experimentIds: ExperimentId[];
  kind: 'plaza' | 'lab' | 'comms';
}

export const CAMPUS_STATIONS: CampusStation[] = [
  {
    id: 'central-command',
    name: 'Central Command',
    shortName: 'Plaza',
    tagline: 'Campus Hub · About, Education & Skills',
    description:
      'Main spawn plaza featuring the rotating TR hologram, emerald energy core, and Teja Ramidi’s engineering overview.',
    position: [0, 0, 0],
    interactionPoint: [0, 0, 3.6],
    buildingRadius: 2.2,
    accentColor: '#A3FF85',
    projectIds: [],
    experimentIds: [],
    kind: 'plaza',
  },
  {
    id: 'nlp-lab',
    name: 'NLP Lab',
    shortName: 'NLP',
    tagline: 'Multilingual Emotion & RAG Research',
    description:
      'Acoustic waveform installations and multilingual journaling pipelines powering EchoMind.',
    position: [0, 0, -22],
    interactionPoint: [0, 0, -17.2],
    buildingRadius: 3.1,
    accentColor: '#36D67A',
    projectIds: ['echomind'],
    experimentIds: ['echomind'],
    kind: 'lab',
  },
  {
    id: 'verification-lab',
    name: 'Verification Lab',
    shortName: 'Verify',
    tagline: 'Evidence Retrieval & Media Forensics',
    description:
      'Fact-checking workstations, media screening rigs, and lexical NLP classifiers for TrustCheck AI and Fake News Detection.',
    position: [15, 0, -16],
    interactionPoint: [11.6, 0, -12.4],
    buildingRadius: 3.2,
    accentColor: '#A3FF85',
    projectIds: ['trustcheck-ai', 'fake-news-detection'],
    experimentIds: ['trustcheck', 'fakenews'],
    kind: 'lab',
  },
  {
    id: 'vision-lab',
    name: 'Computer Vision Lab',
    shortName: 'Vision',
    tagline: 'ResNet-18 Transfer Learning & Hand Landmarks',
    description:
      'Optical tracking rig and gesture recognition screens for SignWordNet.',
    position: [22, 0, -2],
    interactionPoint: [17.2, 0, -1.5],
    buildingRadius: 3.0,
    accentColor: '#36D67A',
    projectIds: ['sign-language-translation'],
    experimentIds: ['signlanguage'],
    kind: 'lab',
  },
  {
    id: 'healthcare-lab',
    name: 'Healthcare AI Lab',
    shortName: 'Health',
    tagline: 'Spatio-Temporal ICU Modeling (Research)',
    description:
      'Clinical telemetry monitors and temporal modeling workstations for PhysioGraph.',
    position: [18, 0, 14],
    interactionPoint: [14.0, 0, 10.8],
    buildingRadius: 3.1,
    accentColor: '#D4AF64',
    projectIds: ['physiograph'],
    experimentIds: ['physiograph'],
    kind: 'lab',
  },
  {
    id: 'rl-arena',
    name: 'Reinforcement Learning Arena',
    shortName: 'RL Arena',
    tagline: 'Masked Self-Play PPO & Opponent Profiling',
    description:
      'Circular strategy arena with animated digital cards and reward telemetry for StratDeck.',
    position: [6, 0, 22],
    interactionPoint: [4.6, 0, 17.2],
    buildingRadius: 3.3,
    accentColor: '#D4AF64',
    projectIds: ['stratdeck'],
    experimentIds: ['stratdeck'],
    kind: 'lab',
  },
  {
    id: 'agentic-lab',
    name: 'Agentic AI Lab',
    shortName: 'Agents',
    tagline: 'Autonomous Planning & Deterministic BI',
    description:
      'Control room with floating task boards and business intelligence dashboards for LifeOS and Monday BI Agent.',
    position: [-10, 0, 20],
    interactionPoint: [-7.8, 0, 15.6],
    buildingRadius: 3.2,
    accentColor: '#A3FF85',
    projectIds: ['lifeos', 'monday-bi-agent'],
    experimentIds: ['lifeos', 'mondaybi'],
    kind: 'lab',
  },
  {
    id: 'drone-lab',
    name: 'Robotics & Drone Lab',
    shortName: 'Drones',
    tagline: 'Geospatial Route Planning & Flight Sim',
    description:
      'Helipad, miniature delivery quadcopters, charging bays, and Hanamkonda route simulator.',
    position: [-21, 0, 10],
    interactionPoint: [-16.3, 0, 7.8],
    buildingRadius: 3.2,
    accentColor: '#36D67A',
    projectIds: ['drone-delivery-system'],
    experimentIds: ['drone'],
    kind: 'lab',
  },
  {
    id: 'mlops-station',
    name: 'MLOps Station',
    shortName: 'MLOps',
    tagline: 'Containerized Batch Ingestion & Metrics',
    description:
      'Server racks, cooling fans, and pipeline telemetry monitors for MLOps BTC Pipeline.',
    position: [-22, 0, -6],
    interactionPoint: [-17.2, 0, -4.6],
    buildingRadius: 3.0,
    accentColor: '#36D67A',
    projectIds: ['mlops-btc-pipeline'],
    experimentIds: ['mlops'],
    kind: 'lab',
  },
  {
    id: 'comms-center',
    name: 'Communication Center',
    shortName: 'Comms',
    tagline: 'Connect · GitHub, LinkedIn, LeetCode & Email',
    description:
      'Subspace antenna array and contact terminal for reaching Teja Ramidi directly.',
    position: [-14, 0, -18],
    interactionPoint: [-10.9, 0, -14.0],
    buildingRadius: 3.0,
    accentColor: '#D4AF64',
    projectIds: [],
    experimentIds: [],
    kind: 'comms',
  },
];

export const CAMPUS_WORLD_RADIUS = 32;

export function getStationById(id: StationId): CampusStation | undefined {
  return CAMPUS_STATIONS.find((s) => s.id === id);
}
