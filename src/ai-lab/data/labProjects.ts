import { projects as classicProjects } from '../../data/projects';
import type { ProjectItem } from '../../types/portfolio';

// Additional verified GitHub repositories showcased specifically in AI Lab stations
const additionalLabProjects: ProjectItem[] = [
  {
    id: 'fake-news-detection',
    title: 'Fake News Detection — Classical NLP & TF-IDF Classification',
    shortTitle: 'Fake News Detection',
    subtitle: 'TF-IDF Feature Engineering & Supervised Classification',
    description:
      'Supervised machine learning pipeline classifying news articles using text preprocessing, TF-IDF vectorization, and linear/ensemble classifiers.',
    categories: ['Machine Learning'],
    technologies: ['Python', 'Scikit-learn', 'TF-IDF', 'NLP', 'Jupyter'],
    status: 'Completed',
    image: '/images/projects/trustcheck-ai.webp',
    imageAlt: 'Fake News Detection NLP classification conceptual preview',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/Fake-News-Detection',
    featured: false,
    caseStudy: {
      problemStatement:
        'Automated screening of misleading news headlines and body text requires fast, interpretable lexical baselines alongside modern LLM verifiers.',
      solution:
        'Built a reproducible text preprocessing and TF-IDF classification pipeline evaluating linear and tree-based models on labeled news datasets.',
      keyFeatures: [
        'Tokenization, stop-word filtering, and n-gram TF-IDF feature extraction',
        'Comparison across Logistic Regression and Passive-Aggressive / tree baselines',
        'Transparent lexical weight inspection explaining which phrases drove classification',
      ],
      architecture: 'Raw Article Text -> Preprocessing -> TF-IDF Vectorizer -> Supervised Classifier.',
      contribution:
        'Implemented the preprocessing pipeline, feature vectorization, and classifier evaluation notebooks.',
      challenges:
        'Dataset-specific vocabulary bias and generalizing beyond training-period phrasing.',
    },
  },
  {
    id: 'monday-bi-agent',
    title: 'Monday.com Business Intelligence Agent',
    shortTitle: 'Monday BI Agent',
    subtitle: 'Anti-Hallucination Conversational Analytics',
    description:
      'AI-powered business intelligence agent querying Monday.com Deals and Work Orders boards with strict data normalization, deterministic metric math, cross-board joins, and data-quality reporting.',
    categories: ['Generative AI', 'Data Engineering', 'Software Engineering'],
    technologies: ['JavaScript', 'GraphQL', 'LLM Intent Parsing', 'Data Normalization'],
    status: 'Completed',
    image: '/images/projects/lifeos.webp',
    imageAlt: 'Monday BI Agent conversational analytics preview',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/monday-bi-agent',
    featured: false,
    caseStudy: {
      problemStatement:
        'Operational boards contain messy formats, missing currencies, and stray rows—and LLMs frequently hallucinate arithmetic when summarizing them.',
      solution:
        'Separated natural-language intent parsing from 100% deterministic metric computation and surfaced explicit data-quality caveats.',
      keyFeatures: [
        'Live GraphQL integration across Monday.com Deals and Work Orders boards',
        'Typed data normalization layer handling inconsistent dates, currencies, and sector labels',
        '100% deterministic revenue, weighted pipeline, and cross-board join calculations',
        'Transparent data-quality reporting for omitted or incomplete rows',
      ],
      architecture:
        'Conversational UI -> Structured LLM Intent Parser -> Deterministic Query Planner -> Normalization & Quality Engine.',
      contribution:
        'Built the GraphQL repository layer, typed normalization engine, deterministic cross-board calculator, and conversational dashboard.',
      challenges:
        'Handling inconsistent date formats, ambiguous sector labels, and cross-board entity matching.',
    },
  },
  {
    id: 'mlops-btc-pipeline',
    title: 'MLOps BTC Signal Pipeline',
    shortTitle: 'MLOps BTC Pipeline',
    subtitle: 'Containerized Batch Ingestion & Structured Metrics',
    description:
      'Reproducible containerized batch pipeline ingesting cryptocurrency OHLCV data, computing rolling-mean signals, and emitting structured logs and JSON metrics.',
    categories: ['Data Engineering', 'Machine Learning'],
    technologies: ['Python', 'Docker', 'Pandas', 'Structured Logging', 'JSON Metrics'],
    status: 'Completed',
    image: '/images/projects/icu-deterioration.webp',
    imageAlt: 'MLOps BTC Pipeline containerized telemetry preview',
    isConceptualArtwork: true,
    githubUrl: 'https://github.com/Tejaramidi0118/mlops-btc-pipeline',
    featured: false,
    caseStudy: {
      problemStatement:
        'Ad-hoc quantitative scripts often fail silently or produce irreproducible outputs across environments.',
      solution:
        'Packaged OHLCV ingestion and rolling-mean signal generation into a deterministic, observable Docker batch pipeline.',
      keyFeatures: [
        'Parameterized OHLCV batch data ingestion',
        'Deterministic rolling-mean signal computation',
        'Docker containerization for reproducible execution',
        'Structured logging and machine-readable JSON metrics output',
      ],
      architecture:
        'Config/CLI -> OHLCV Ingestion -> Rolling-Mean Signal Engine -> Structured Logger & JSON Metrics Output.',
      contribution:
        'Built the ingestion pipeline, Docker container configuration, structured logging, and JSON metrics exporter.',
      challenges:
        'Ensuring reproducible container builds and clean error handling on malformed inputs.',
    },
  },
];

export const allLabProjects: ProjectItem[] = [...classicProjects, ...additionalLabProjects];

export function getLabProjectById(id: string): ProjectItem | undefined {
  return allLabProjects.find((p) => p.id === id);
}
