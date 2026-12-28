import { educationList } from '../../data/education';
import { personalInfo } from '../../data/personal';
import { CAMPUS_STATIONS, type StationId } from '../data/campusStations';
import { allLabProjects } from '../data/labProjects';

export type AssistantToolCall =
  | { tool: 'navigateToStation'; stationId: StationId }
  | { tool: 'openProject'; projectId: string; stationId: StationId }
  | { tool: 'openCampusMap' }
  | { tool: 'showEducation' }
  | { tool: 'showResume' }
  | { tool: 'showContact' }
  | { tool: 'startGuidedTour' }
  | { tool: 'stopNavigation' }
  | { tool: 'returnToPlaza' };

export interface AssistantResponse {
  text: string;
  mode: 'Local Command Mode' | 'Ollama Local LLM';
  sources: string[];
  toolCall?: AssistantToolCall;
}

const VALID_STATION_IDS = new Set<string>(CAMPUS_STATIONS.map((s) => s.id));
const VALID_PROJECT_IDS = new Set<string>(allLabProjects.map((p) => p.id));

export function validateToolCall(call: AssistantToolCall): boolean {
  switch (call.tool) {
    case 'navigateToStation':
      return VALID_STATION_IDS.has(call.stationId);
    case 'openProject':
      return VALID_PROJECT_IDS.has(call.projectId) && VALID_STATION_IDS.has(call.stationId);
    case 'openCampusMap':
    case 'showEducation':
    case 'showResume':
    case 'showContact':
    case 'startGuidedTour':
    case 'stopNavigation':
    case 'returnToPlaza':
      return true;
    default:
      return false;
  }
}

function findStationForProject(projectId: string): StationId {
  const st = CAMPUS_STATIONS.find((s) => s.projectIds.includes(projectId));
  return st?.id ?? 'central-command';
}

export function runLocalAssistant(query: string): AssistantResponse {
  const q = query.trim().toLowerCase();

  if (q.includes('stop') || q.includes('cancel')) {
    return {
      text: 'Stopping autonomous navigation. You have manual control.',
      mode: 'Local Command Mode',
      sources: ['NEXUS Navigation Controller'],
      toolCall: { tool: 'stopNavigation' },
    };
  }

  if (q.includes('plaza') || q.includes('reset') || q.includes('home') || q.includes('spawn')) {
    return {
      text: 'Plotting an A* route back to Central Command.',
      mode: 'Local Command Mode',
      sources: ['Central Command'],
      toolCall: { tool: 'returnToPlaza' },
    };
  }

  if (q.includes('tour') || q.includes('guide')) {
    return {
      text: 'Starting the AI Engineer Guided Tour across EchoMind, TrustCheck AI, PhysioGraph, StratDeck, and Agentic AI.',
      mode: 'Local Command Mode',
      sources: ['Campus Guided Tour'],
      toolCall: { tool: 'startGuidedTour' },
    };
  }

  if (q.includes('map')) {
    return {
      text: 'Opening the interactive campus map.',
      mode: 'Local Command Mode',
      sources: ['Campus Directory'],
      toolCall: { tool: 'openCampusMap' },
    };
  }

  if (q.includes('education') || q.includes('college') || q.includes('amrita') || q.includes('school')) {
    const summary = educationList.map((e) => `${e.institution} (${e.credential})`).join('; ');
    return {
      text: `Teja's education: ${summary}. Navigating to Central Command for full details.`,
      mode: 'Local Command Mode',
      sources: ['Education Record'],
      toolCall: { tool: 'showEducation' },
    };
  }

  if (q.includes('resume') || q.includes('cv')) {
    return {
      text: personalInfo.resumeUrl
        ? 'Opening Central Command where Teja’s resume link is available.'
        : 'A resume PDF has not been uploaded to the repository yet. Navigating to Central Command & Communication Center.',
      mode: 'Local Command Mode',
      sources: ['Personal Configuration'],
      toolCall: { tool: 'showResume' },
    };
  }

  if (q.includes('contact') || q.includes('email') || q.includes('linkedin') || q.includes('github')) {
    return {
      text: 'Navigating to the Communication Center for GitHub, LinkedIn, LeetCode, and Gmail compose.',
      mode: 'Local Command Mode',
      sources: ['Communication Center'],
      toolCall: { tool: 'showContact' },
    };
  }

  if (q.includes('compare') && q.includes('echomind') && q.includes('trustcheck')) {
    const echo = allLabProjects.find((p) => p.id === 'echomind');
    const trust = allLabProjects.find((p) => p.id === 'trustcheck-ai');
    return {
      text: `EchoMind (${echo?.subtitle}) focuses on multilingual emotion-aware journaling with XLM-RoBERTa and 3-source pgvector RAG, whereas TrustCheck AI (${trust?.subtitle}) investigates factual claims (GNews, Tavily, Groq) and screens images/videos (Frontier, GPTTrace).`,
      mode: 'Local Command Mode',
      sources: ['EchoMind', 'TrustCheck AI'],
    };
  }

  if (q.includes('pytorch')) {
    const matching = allLabProjects
      .filter((p) => p.technologies.some((t) => t.toLowerCase().includes('pytorch')))
      .map((p) => p.shortTitle);
    return {
      text: `Projects built with PyTorch include: ${matching.join(', ')}.`,
      mode: 'Local Command Mode',
      sources: matching,
    };
  }

  if (q.includes('nlp') || q.includes('echomind') || q.includes('emotion')) {
    return {
      text: 'EchoMind is Teja’s multilingual emotion-aware journaling project (XLM-RoBERTa + pgvector RAG). Navigating to the NLP Lab.',
      mode: 'Local Command Mode',
      sources: ['NLP Lab', 'EchoMind'],
      toolCall: { tool: 'navigateToStation', stationId: 'nlp-lab' },
    };
  }

  if (q.includes('trustcheck') || q.includes('verif') || q.includes('fake news')) {
    return {
      text: 'Navigating to the Verification Lab housing TrustCheck AI and Fake News Detection.',
      mode: 'Local Command Mode',
      sources: ['Verification Lab', 'TrustCheck AI'],
      toolCall: { tool: 'navigateToStation', stationId: 'verification-lab' },
    };
  }

  if (q.includes('reinforcement') || q.includes('stratdeck') || q.includes('ppo')) {
    return {
      text: 'Navigating to the Reinforcement Learning Arena featuring StratDeck (Masked Self-Play PPO).',
      mode: 'Local Command Mode',
      sources: ['Reinforcement Learning Arena', 'StratDeck'],
      toolCall: { tool: 'navigateToStation', stationId: 'rl-arena' },
    };
  }

  if (q.includes('icu') || q.includes('physiograph') || q.includes('health')) {
    const phys = allLabProjects.find((p) => p.id === 'physiograph');
    return {
      text: `PhysioGraph models ICU time-series with Graph Attention Networks and Causal TCNs (82.64% AUROC on retrospective MIMIC-IV windows). Navigating to the Healthcare AI Lab.`,
      mode: 'Local Command Mode',
      sources: ['Healthcare AI Lab', phys?.shortTitle ?? 'PhysioGraph'],
      toolCall: { tool: 'navigateToStation', stationId: 'healthcare-lab' },
    };
  }

  if (q.includes('sign') || q.includes('vision') || q.includes('resnet')) {
    return {
      text: 'Navigating to the Computer Vision Lab featuring Sign Language Recognition (SignWordNet).',
      mode: 'Local Command Mode',
      sources: ['Computer Vision Lab'],
      toolCall: { tool: 'navigateToStation', stationId: 'vision-lab' },
    };
  }

  if (q.includes('drone') || q.includes('robotics')) {
    return {
      text: 'Navigating to the Robotics & Drone Lab featuring the Hanamkonda Drone Delivery Simulator.',
      mode: 'Local Command Mode',
      sources: ['Robotics & Drone Lab'],
      toolCall: { tool: 'navigateToStation', stationId: 'drone-lab' },
    };
  }

  if (q.includes('mlops') || q.includes('pipeline') || q.includes('btc')) {
    return {
      text: 'Navigating to the MLOps Station featuring the containerized BTC Signal Pipeline.',
      mode: 'Local Command Mode',
      sources: ['MLOps Station'],
      toolCall: { tool: 'navigateToStation', stationId: 'mlops-station' },
    };
  }

  if (q.includes('lifeos') || q.includes('monday') || q.includes('agent')) {
    return {
      text: 'Navigating to the Agentic AI Lab featuring LifeOS and Monday BI Agent.',
      mode: 'Local Command Mode',
      sources: ['Agentic AI Lab'],
      toolCall: { tool: 'navigateToStation', stationId: 'agentic-lab' },
    };
  }

  // Fallback project name search
  const matchedProj = allLabProjects.find((p) =>
    q.includes(p.shortTitle.toLowerCase()),
  );
  if (matchedProj) {
    const stationId = findStationForProject(matchedProj.id);
    return {
      text: `${matchedProj.shortTitle}: ${matchedProj.description} Navigating to its lab now.`,
      mode: 'Local Command Mode',
      sources: [matchedProj.shortTitle],
      toolCall: { tool: 'openProject', projectId: matchedProj.id, stationId },
    };
  }

  return {
    text: 'I can guide you to any of the 10 campus labs, compare projects (e.g. EchoMind vs TrustCheck AI), list PyTorch projects, or start a Guided Tour. Try asking: "Take me to the reinforcement learning laboratory."',
    mode: 'Local Command Mode',
    sources: ['Campus Directory'],
  };
}
