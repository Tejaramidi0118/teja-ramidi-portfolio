export type UniverseEnvironmentType =
  | 'trustcheck'
  | 'echomind'
  | 'stratdeck'
  | 'physiograph'
  | 'vision'
  | 'drone'
  | 'lifeos'
  | 'default';

export interface UniversePreset {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  environmentType: UniverseEnvironmentType;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fogColor: string;
  bgRadialGlow: string;
  particleDensity: number;
}

export const UNIVERSE_PRESETS: Record<string, UniversePreset> = {
  'trustcheck-ai': {
    id: 'trustcheck-ai',
    indexLabel: '01',
    name: 'Forensic Verification Grid',
    subtitle: 'Evidence retrieval & synthetic media scan plane',
    environmentType: 'trustcheck',
    primaryColor: '#36D67A',
    secondaryColor: '#7CF3D0',
    accentColor: '#D4AF64',
    fogColor: '#050C09',
    bgRadialGlow:
      'radial-gradient(circle at 55% 42%, rgba(54, 214, 122, 0.14) 0%, rgba(124, 243, 208, 0.05) 42%, rgba(5, 11, 8, 0) 74%)',
    particleDensity: 1,
  },
  echomind: {
    id: 'echomind',
    indexLabel: '02',
    name: 'Acoustic Emotion Field',
    subtitle: 'Harmonic resonance & multilingual reflection',
    environmentType: 'echomind',
    primaryColor: '#9F8FEF',
    secondaryColor: '#36D67A',
    accentColor: '#D8C9FF',
    fogColor: '#080710',
    bgRadialGlow:
      'radial-gradient(circle at 50% 44%, rgba(159, 143, 239, 0.15) 0%, rgba(54, 214, 122, 0.06) 44%, rgba(5, 11, 8, 0) 76%)',
    particleDensity: 1,
  },
  stratdeck: {
    id: 'stratdeck',
    indexLabel: '03',
    name: 'Tactical Policy Arena',
    subtitle: 'Masked self-play & decision trajectories',
    environmentType: 'stratdeck',
    primaryColor: '#D4AF64',
    secondaryColor: '#A3FF85',
    accentColor: '#F3D899',
    fogColor: '#090B07',
    bgRadialGlow:
      'radial-gradient(circle at 52% 42%, rgba(212, 175, 100, 0.14) 0%, rgba(163, 255, 133, 0.05) 42%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.9,
  },
  physiograph: {
    id: 'physiograph',
    indexLabel: '04',
    name: 'Temporal Signal Horizon',
    subtitle: 'Multi-channel physiological waveform manifold',
    environmentType: 'physiograph',
    primaryColor: '#45E3B4',
    secondaryColor: '#A3FF85',
    accentColor: '#8CF7E0',
    fogColor: '#050D0B',
    bgRadialGlow:
      'radial-gradient(circle at 50% 45%, rgba(69, 227, 180, 0.13) 0%, rgba(163, 255, 133, 0.05) 44%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.95,
  },
  'sign-language-translation': {
    id: 'sign-language-translation',
    indexLabel: '05',
    name: 'Spatial Landmark Lattice',
    subtitle: 'Articulated gesture keypoints & vision vectors',
    environmentType: 'vision',
    primaryColor: '#5EEAD4',
    secondaryColor: '#A3FF85',
    accentColor: '#BAE6FD',
    fogColor: '#050B0D',
    bgRadialGlow:
      'radial-gradient(circle at 52% 44%, rgba(94, 234, 212, 0.14) 0%, rgba(163, 255, 133, 0.05) 42%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.9,
  },
  'drone-delivery-system': {
    id: 'drone-delivery-system',
    indexLabel: '06',
    name: 'Aerial Corridor Mesh',
    subtitle: 'Dynamic routing splines & waypoint telemetry',
    environmentType: 'drone',
    primaryColor: '#F59E0B',
    secondaryColor: '#36D67A',
    accentColor: '#FDE68A',
    fogColor: '#0B0906',
    bgRadialGlow:
      'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.13) 0%, rgba(54, 214, 122, 0.05) 44%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.9,
  },
  lifeos: {
    id: 'lifeos',
    indexLabel: '07',
    name: 'Agentic Orbit Core',
    subtitle: 'Autonomous planning rings & retrieval nodes',
    environmentType: 'lifeos',
    primaryColor: '#A3FF85',
    secondaryColor: '#D4AF64',
    accentColor: '#D8FFC9',
    fogColor: '#060D08',
    bgRadialGlow:
      'radial-gradient(circle at 50% 44%, rgba(163, 255, 133, 0.14) 0%, rgba(212, 175, 100, 0.06) 44%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 1,
  },
  'urban-heat-island': {
    id: 'urban-heat-island',
    indexLabel: '08',
    name: 'Thermal Canopy Gradient',
    subtitle: 'Spatial climate variance & geospatial inference',
    environmentType: 'default',
    primaryColor: '#FB7185',
    secondaryColor: '#36D67A',
    accentColor: '#FDBA74',
    fogColor: '#0C0708',
    bgRadialGlow:
      'radial-gradient(circle at 50% 45%, rgba(251, 113, 133, 0.13) 0%, rgba(54, 214, 122, 0.05) 44%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.95,
  },
  default: {
    id: 'default',
    indexLabel: '00',
    name: 'Emerald Continuum',
    subtitle: 'Core AI engineering universe',
    environmentType: 'default',
    primaryColor: '#A3FF85',
    secondaryColor: '#36D67A',
    accentColor: '#D4AF64',
    fogColor: '#050B08',
    bgRadialGlow:
      'radial-gradient(circle at 50% 44%, rgba(54, 214, 122, 0.12) 0%, rgba(8, 116, 67, 0.04) 44%, rgba(5, 11, 8, 0) 75%)',
    particleDensity: 0.85,
  },
};

export function getUniversePreset(projectId?: string | null): UniversePreset {
  if (!projectId) return UNIVERSE_PRESETS.default;
  return UNIVERSE_PRESETS[projectId] ?? UNIVERSE_PRESETS.default;
}
