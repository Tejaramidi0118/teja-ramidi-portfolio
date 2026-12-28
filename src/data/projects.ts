import type { ProjectItem } from '../types/portfolio';

export const projects: ProjectItem[] = [
  {
    id: 'echomind',
    title: 'EchoMind — Emotion-Aware Journal Analysis & Adaptive Wellness System',
    shortTitle: 'EchoMind',
    subtitle: 'Multilingual NLP, Speech Emotion & pgvector RAG',
    description:
      'Collaborative multilingual emotion-aware journaling application combining text and speech emotion analysis, Emotional Momentum tracking, and 3-source RAG wellness reflections.',
    categories: ['Generative AI', 'Machine Learning', 'Deep Learning', 'Full-Stack AI'],
    technologies: ['Python', 'XLM-RoBERTa', 'LangChain', 'Hugging Face', 'Supabase pgvector', 'RAG'],
    status: 'Live & Deployed',
    image: '/images/projects/echomind.webp',
    imageAlt: 'EchoMind voice and text journaling mobile interface',
    isConceptualArtwork: false,
    isCollaborative: true,
    githubUrl: 'https://github.com/Tejaramidi0118/Emotion-Aware-Journal-Analysis-System',
    liveUrl: 'https://echomind-ai-2026.web.app',
    featured: true,
    disclaimer:
      'Collaborative course project (22AIE315). Designed for personal reflection and adaptive wellness guidance; not a medical diagnosis platform.',
    caseStudy: {
      problemStatement:
        'Conventional journaling tools lack longitudinal emotional awareness and struggle with multilingual and regional expression across text and voice.',
      solution:
        'Built a privacy-conscious journaling pipeline that extracts emotion signals from text and speech, tracks 7/14-day Emotional Momentum Scores, and generates context-aware reflections via 3-source RAG.',
      keyFeatures: [
        'Multilingual text and acoustic emotion extraction across 4 languages (including Telugu and Malayalam)',
        'Emotional Momentum Score (EMS) tracking stress trajectories over 7 and 14-day windows',
        '3-source Supabase pgvector RAG combining wellness knowledge, journal memory, and intervention history',
        'In-context adaptive feedback loop (-5 to +5) that refines suggestions without retraining',
      ],
      architecture:
        'XLM-RoBERTa + Acoustic Emotion Vectors -> EMS Trajectory Engine -> 384-dim MiniLM Embeddings -> Supabase pgvector RAG -> Context-Aware Reflection Engine.',
      contribution:
        'Co-developed with teammates; contributed to the 3-source pgvector RAG pipeline, Emotional Momentum Score trajectory tracking, and adaptive feedback loop.',
      challenges:
        'Aligning linguistic and acoustic emotion representations and curating balanced multilingual journal data.',
    },
  },
  {
    id: 'physiograph',
    title:
      'PhysioGraph — Spatio-Temporal Graph Networks for Early ICU Deterioration Detection',
    shortTitle: 'PhysioGraph',
    subtitle: 'PyTorch Geometric, GAT, Causal TCN & PostgreSQL',
    description:
      'Explainable spatio-temporal graph neural network combining Graph Attention Networks and Causal Temporal Convolutional Networks over physiological graphs for early ICU deterioration modeling.',
    categories: ['Deep Learning', 'Machine Learning', 'Data Engineering'],
    technologies: ['Python', 'PyTorch', 'PyTorch Geometric', 'GAT', 'TCN', 'PostgreSQL', 'MIMIC-IV'],
    status: 'Research Evaluation',
    image: '/images/projects/icu-deterioration.webp',
    imageAlt: 'Conceptual intensive care monitoring bay with emerald telemetry displays',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/physiograph-icu-deterioration',
    featured: true,
    disclaimer:
      'Retrospective research evaluation on MIMIC-IV-v3.1 windows only; not clinically validated or deployed.',
    caseStudy: {
      problemStatement:
        'Conventional ICU early-warning scores treat vital signs and lab values independently, missing cross-organ coupling and temporal inflection patterns prior to acute deterioration.',
      solution:
        'Formulated physiological variables as an 8-node, 15-edge directed graph processed by Graph Attention Networks and Causal TCNs with multi-horizon supervision.',
      keyFeatures: [
        '8-node, 15-edge domain-grounded physiological graph inductive bias',
        'Causal Temporal Convolutional Network with a 31-hour receptive field over 24h lookback windows',
        'Dual Attention Pooling for trajectory inflection and organ-level attribution',
        'Multi-horizon auxiliary supervision across 6h, 8h, and 12h prediction windows',
      ],
      architecture:
        'PostgreSQL Cohort Pipeline -> 8-Node Directed Graph -> GAT Spatial Message Passing -> Causal TCN -> Dual Attention Pooling -> Multi-Horizon Risk Head.',
      contribution:
        'Built the PostgreSQL cohort extraction pipeline, formulated the spatio-temporal GAT + Causal TCN model in PyTorch Geometric, and ran retrospective evaluations.',
      challenges:
        'Severe class imbalance (~1.30% positive prevalence), irregular clinical sampling intervals, and enforcing strict causal convolutions without future leakage.',
      results: [
        'AUROC: 82.64% across 845,689 evaluated retrospective windows',
        'AUPRC: 0.1853 under ~1.30% positive prevalence',
        'Multi-horizon evaluation across 6h, 8h, and 12h lead times',
      ],
    },
  },
  {
    id: 'sign-language-translation',
    title: 'SignWordNet — Sign Language Recognition using Deep Learning',
    shortTitle: 'Sign Language Translation',
    subtitle: 'ResNet-18 Transfer Learning & Computer Vision',
    description:
      'Computer vision system recognizing hand gesture signs using an ImageNet-pretrained ResNet-18 backbone, gated residual adaptation, ROI preprocessing, MediaPipe, and Grad-CAM.',
    categories: ['Computer Vision', 'Deep Learning', 'Machine Learning', 'Software Engineering'],
    technologies: ['Python', 'PyTorch', 'ResNet-18', 'OpenCV', 'MediaPipe', 'Grad-CAM'],
    status: 'Completed',
    image: '/images/projects/sign-language.webp',
    imageAlt:
      'Conceptual studio photograph of a hand sign gesture with emerald computer vision tracking landmarks',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/Sign-Language-Translation',
    featured: true,
    caseStudy: {
      problemStatement:
        'Real-time hand gesture recognition struggles with background clutter, lighting shifts, and limited labeled gesture diversity.',
      solution:
        'Combined ROI hand-region isolation and synthetic gesture augmentation with a pretrained ResNet-18 backbone enhanced by a gated residual adaptation module.',
      keyFeatures: [
        'Region-of-Interest (ROI) hand isolation and synthetic gesture data augmentation',
        'SignWordNet architecture: ResNet-18 backbone + gated residual adaptation module',
        'Real-time webcam gesture inference pipeline using OpenCV and MediaPipe',
        'Grad-CAM visual attribution to verify model focus on hand geometry',
      ],
      architecture:
        'OpenCV + MediaPipe ROI Extractor -> Pretrained ResNet-18 Backbone -> Gated Residual Adaptation Head -> Gesture Classifier + Grad-CAM Overlay.',
      contribution:
        'Implemented the preprocessing and augmentation scripts, SignWordNet gated residual adaptation module, real-time inference loop, and Grad-CAM visualization.',
      challenges:
        'Preventing background shortcuts during training and maintaining low-latency inference on live video frames.',
    },
  },
  {
    id: 'trustcheck-ai',
    title: 'TrustCheck AI — Multimodal AI Verification & Media Forensics Platform',
    shortTitle: 'TrustCheck AI',
    subtitle: 'Multimodal AI Verification & Media Forensics Platform',
    description:
      'An AI-powered verification platform that investigates factual claims, screens images and videos for signs of AI generation, and organizes supporting evidence into private investigation workspaces.',
    categories: ['Generative AI', 'Computer Vision', 'Full-Stack AI', 'Software Engineering'],
    technologies: [
      'Python',
      'FastAPI',
      'React',
      'TypeScript',
      'Generative AI',
      'Computer Vision',
      'Supabase',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'Three.js',
      'Recharts',
      'Uvicorn',
      'Beautiful Soup',
      'Groq',
      'Gemini',
      'Frontier',
      'GPTTrace',
      'Tavily',
      'GNews',
      'PostgreSQL',
      'Row-Level Security',
      'Vercel',
    ],
    status: 'Live',
    image: '/images/projects/trustcheck-ai.webp',
    imageAlt:
      'TrustCheck AI conceptual 3D forensic scanning interface analyzing facial authenticity with emerald beam',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/Trust-Check',
    liveUrl: 'https://trustcheckai-web.vercel.app/',
    featured: true,
    disclaimer:
      'Media detectors (Frontier and GPTTrace) provide screening signals rather than guaranteed authenticity verification; video frame percentages indicate how many sampled frames crossed the threshold, not the probability that a video is fake. Local model inference and automatic social-video link resolution are supported in local runs, while the public Vercel deployment uses Hugging Face ZeroGPU screening and Vercel Python functions.',
    caseStudy: {
      problemStatement:
        'Misinformation and synthetic media often require switching between separate news search tools, image/video detectors, and manual note-taking without unified citation tracking or private case organization.',
      solution:
        'TrustCheck AI brings together evidence-based fact-checking, AI-generated media screening, YouTube claim extraction, and private investigation workspaces with downloadable PDF reports.',
      keyFeatures: [
        'AI-powered factual claim verification using GNews and Tavily retrieval with Groq LLM evidence assessment and source citations',
        'AI-generated image screening using Frontier (hosted via Hugging Face ZeroGPU online, or local Python inference)',
        'Video screening using GPTTrace with 16-frame sampling (percentage reflects sampled frames crossing threshold)',
        'Optional YouTube summarization and claim extraction using Gemini 3.1 Flash-Lite when configured',
        'Private investigation case management with guest and authenticated Supabase sessions, Row-Level Security, and PDF report exports',
      ],
      architecture:
        'React + TypeScript + Vite (Vercel) -> Supabase Auth/PostgreSQL/RLS & Storage | Vercel Python / FastAPI (GNews, Tavily, Groq, Gemini) | Hugging Face ZeroGPU Space (Frontier & GPTTrace).',
      contribution:
        'Architected and built the full-stack React/TypeScript frontend, FastAPI & Vercel Python verification endpoints, Supabase RLS schema, and media screening integrations.',
      challenges:
        'Enforcing grounded source citations within strict prompt budgets, distinguishing public Vercel capabilities from optional local inference/yt-dlp resolution, and presenting detector outputs responsibly without overstating certainty.',
    },
  },
  {
    id: 'stratdeck',
    title: 'StratDeck — Profile-Aware Dynamic Difficulty Adjustment with Masked PPO',
    shortTitle: 'StratDeck',
    subtitle: 'Reinforcement Learning, Self-Play & Grounded XAI',
    description:
      'End-to-end reinforcement learning framework integrating Masked Self-Play PPO, unsupervised player profiling, closed-loop dynamic difficulty adjustment, and grounded XAI.',
    categories: ['Reinforcement Learning', 'Machine Learning', 'Software Engineering'],
    technologies: ['Python', 'PyTorch', 'Gymnasium', 'MaskablePPO', 'Flask', 'Ollama'],
    status: 'Live & Deployed',
    image: '/images/projects/stratdeck.webp',
    imageAlt:
      'Conceptual dark studio photograph of metallic and obsidian playing cards with emerald light arcs',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/StratDeck',
    liveUrl: 'https://stratdeck-5ua1.onrender.com/',
    featured: true,
    caseStudy: {
      problemStatement:
        'Static game AI opponents either overwhelm beginners or feel trivial to experienced players in partially observable imperfect-information card games.',
      solution:
        'Created an adaptive RL agent trained via Masked Self-Play PPO that profiles opponent playstyles and dynamically calibrates challenge while grounding explanations in game telemetry.',
      keyFeatures: [
        'Custom Gymnasium POSG environment for imperfect-information card gameplay',
        'Masked Self-Play PPO policy with legal action masking (sb3-contrib)',
        'Unsupervised behavioral opponent profiling and closed-loop DDA controller',
        'Flask web app with Ollama-powered grounded XAI explanations',
      ],
      architecture:
        'Gymnasium POSG Env -> MaskablePPO Policy -> Opponent Profiler -> DDA Controller -> Grounded XAI Layer.',
      contribution:
        'Built the POSG environment, Masked Self-Play PPO training loop, opponent profiling module, and Flask XAI interface.',
      challenges:
        'Stabilizing self-play convergence in imperfect-information states and verifying explanation grounding.',
    },
  },
  {
    id: 'drone-delivery-system',
    title: 'Real-Time Drone Delivery Simulator',
    shortTitle: 'Drone Delivery System',
    subtitle: 'Hanamkonda Route Planning & Flight Telemetry Simulator',
    description:
      'Multi-stop drone delivery simulation around Hanamkonda, Telangana featuring interactive Leaflet map order placement, randomized tree pathfinding around 124 restricted zones, and live telemetry.',
    categories: ['Software Engineering', 'Data Engineering'],
    technologies: ['Python', 'Flask', 'React', 'Leaflet', 'GeoPandas', 'Shapely', 'OSMnx'],
    status: 'Completed',
    image: '/images/projects/drone-delivery.webp',
    imageAlt:
      'Conceptual cinematic artwork of a delivery drone above a dusk cityscape with emerald trajectory overlays',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/Real-time-Drone-Delivery-System',
    featured: true,
    caseStudy: {
      problemStatement:
        'Planning multi-stop urban delivery routes requires avoiding restricted airspace polygons while tracking simulated battery consumption and ETA.',
      solution:
        'Built a React + Leaflet map interface connected to a Flask + GeoPandas backend that sequences stops and plans collision-free legs around 124 bundled restricted zones.',
      keyFeatures: [
        'Interactive Leaflet map with Esri & OpenStreetMap layers for Hanamkonda, Telangana',
        'Randomized tree pathfinding around 124 GeoJSON restricted zones and buildings',
        'Simulated 15 m/s flight playback with live distance, ETA, and battery telemetry',
        'Sample multi-stop flight and custom map-click order placement',
      ],
      architecture:
        'React 18 + Leaflet Dashboard <-> Flask-CORS API <-> GeoPandas / Shapely / OSMnx Spatial Planner.',
      contribution:
        'Implemented the spatial restriction checks, randomized tree path planner, stop sequencing API, and interactive telemetry playback.',
      challenges:
        'Handling polygon intersection checks cleanly across realistic street and building geometries.',
    },
  },
  {
    id: 'urban-heat-island',
    title: 'Urban Heat Island Detection & Prediction',
    shortTitle: 'Urban Heat Island Detection',
    subtitle: 'Collaborative Big Data & Satellite ML Forecasting',
    description:
      'Collaborative Big Data and ML project analyzing 25 years (2000–2024) of NASA MODIS satellite surface temperature data across 11 Indian cities using PySpark and Spark MLlib.',
    categories: ['Data Engineering', 'Machine Learning'],
    technologies: ['Python', 'PySpark', 'Spark MLlib', 'Google Earth Engine', 'Streamlit', 'Parquet'],
    status: 'Completed',
    image: '/images/projects/urban-heat-island.webp',
    imageAlt:
      'Conceptual aerial thermal infrared visualization showing urban heat islands and cool vegetated corridors',
    isConceptualArtwork: true,
    isCollaborative: true,
    githubUrl: 'https://github.com/kbruhadesh/Urban-Heat-Island-Detection-Prediction-',
    featured: false,
    disclaimer:
      'Collaborative team project; built jointly with teammates using NASA MODIS MOD11A2 satellite data.',
    caseStudy: {
      problemStatement:
        'Rapid urbanization intensifies Urban Heat Island (UHI) effects across Indian cities, requiring multi-decade spatial-temporal analysis for urban planning.',
      solution:
        'Processed 25 years of MODIS MOD11A2 Land Surface Temperature data in Apache Spark and trained Spark MLlib forecasting models for 2025–2030.',
      keyFeatures: [
        '25-year MODIS MOD11A2 satellite temperature ingestion across 11 Indian cities',
        'Distributed ETL and Parquet partitioning by city and year via PySpark',
        'UHI intensity detection and 2025–2030 forecasting with Spark MLlib',
        'Interactive Streamlit dashboard with Plotly and Folium visualizations',
      ],
      architecture:
        'Google Earth Engine (MODIS) -> Partitioned Parquet Storage -> PySpark & Spark MLlib -> Streamlit + Folium Dashboard.',
      contribution:
        'Collaborated on distributed data processing, ML forecasting pipeline development, and geospatial visualization.',
      challenges:
        'Processing multi-decade satellite rasters efficiently across 11 metropolitan regions.',
    },
  },
  {
    id: 'lifeos',
    title: 'LifeOS — Intelligent Personal Productivity & Agentic Planning',
    shortTitle: 'LifeOS',
    subtitle: 'Local AI, Objectives, Retrieval & Agentic Workflows',
    description:
      'Agentic AI personal productivity and planning application exploring intelligent scheduling, objective management, semantic retrieval, local AI integration, and automated workflows.',
    categories: ['Generative AI', 'Full-Stack AI', 'Software Engineering'],
    technologies: ['Python', 'TypeScript', 'Ollama', 'RAG', 'Embeddings', 'Agentic Workflows'],
    status: 'In Progress',
    image: '/images/projects/lifeos.webp',
    imageAlt:
      'LifeOS conceptual render of translucent floating productivity dashboards in dark emerald glass',
    isConceptualArtwork: true,
    featured: false,
    disclaimer: 'Currently in progress under active development; not publicly deployed.',
    caseStudy: {
      problemStatement:
        'Standard task managers track isolated to-dos without connecting daily schedules to long-term objectives, personal context, or adaptive reflection.',
      solution:
        'Designed a unified personal operating system pairing deterministic scheduling constraints with local LLM reasoning and semantic retrieval.',
      keyFeatures: [
        'Objective-to-schedule alignment and structured task planning',
        'Local AI inference via Ollama for privacy-preserving assistance',
        'Semantic retrieval over personal notes, goals, and historical context',
        'Automated planning workflows grounded in user-defined constraints',
      ],
      architecture:
        'Structured Personal State Store + Local Vector Retrieval + Ollama Reasoning Layer + Deterministic Schedule Constraint Engine.',
      contribution:
        'Architected the core objective-to-schedule model, semantic retrieval layer, local AI integration, and agentic planning workflows.',
      challenges:
        'Balancing flexible natural-language planning with deterministic scheduling constraints while keeping local inference responsive.',
    },
  },
];
