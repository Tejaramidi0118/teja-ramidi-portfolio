import { useState } from 'react';
import { ExternalLink, Play, RotateCcw } from 'lucide-react';
import type { ExperimentId } from '../data/campusStations';
import { useLabStore } from '../stores/useLabStore';

export type ExecutionMode =
  | 'Browser Inference'
  | 'Local Backend Inference'
  | 'Authorized Remote API'
  | 'Verified Prerecorded Example'
  | 'Interactive Simulation';

const MODE_BADGES: Record<ExperimentId, { mode: ExecutionMode; note: string }> = {
  echomind: {
    mode: 'Verified Prerecorded Example',
    note: 'Demonstrates EchoMind’s multilingual XLM-RoBERTa + EMS pipeline without retaining visitor text. Not a medical diagnosis.',
  },
  trustcheck: {
    mode: 'Verified Prerecorded Example',
    note: 'Shows a recorded verification trace. For live GNews/Tavily/Groq/ZeroGPU checks, open the deployed TrustCheck AI app.',
  },
  fakenews: {
    mode: 'Interactive Simulation',
    note: 'Educational TF-IDF lexical weighting simulation illustrating preprocessing and linear classification limits.',
  },
  signlanguage: {
    mode: 'Verified Prerecorded Example',
    note: 'Uses verified SignWordNet (ResNet-18) sample gesture classes; uploaded preview images stay strictly in-browser and are never saved.',
  },
  physiograph: {
    mode: 'Interactive Simulation',
    note: 'Synthetic illustrative vital-sign trajectory only. Never collects patient data or provides medical advice.',
  },
  stratdeck: {
    mode: 'Interactive Simulation',
    note: 'Educational Masked-PPO card-turn simulation demonstrating legal action masking, opponent profiling, and reward feedback.',
  },
  mondaybi: {
    mode: 'Interactive Simulation',
    note: '100% deterministic metric computation over an isolated sample Deals & Work Orders dataset.',
  },
  drone: {
    mode: 'Interactive Simulation',
    note: 'Virtual Hanamkonda multi-stop delivery route simulation at 15 m/s with estimated battery telemetry.',
  },
  mlops: {
    mode: 'Interactive Simulation',
    note: 'Step-by-step OHLCV batch ingestion, validation, rolling-mean signal computation, and JSON metrics output.',
  },
  lifeos: {
    mode: 'Interactive Simulation',
    note: 'Isolated sample objective-to-schedule planner; never accesses personal productivity data.',
  },
};

export function ExperimentRunner({ experimentId }: { experimentId: ExperimentId }) {
  const unlockAchievement = useLabStore((s) => s.unlockAchievement);
  const badge = MODE_BADGES[experimentId];

  // EchoMind state
  const [echoText, setEchoText] = useState('I felt overwhelmed with deadlines today, then calmer after an evening walk.');
  const [echoLang, setEchoLang] = useState('English');
  const [echoRun, setEchoRun] = useState(false);

  // TrustCheck state
  const [claimText, setClaimText] = useState('Sample claim: Global renewable electricity capacity grew in 2024.');
  const [claimChecked, setClaimChecked] = useState(false);

  // Fake News state
  const [newsText, setNewsText] = useState('SHOCKING secret miracle cure doctors dont want you to know!!');
  const [newsAnalyzed, setNewsAnalyzed] = useState(false);

  // Sign Language state
  const [signSample, setSignSample] = useState<'Hello' | 'Thank You' | 'I Love You'>('Hello');

  // StratDeck state
  const [round, setRound] = useState(1);
  const [reward, setReward] = useState(0);
  const [lastAction, setLastAction] = useState<string | null>(null);

  // Monday BI state
  const [biQuery, setBiQuery] = useState<'sector' | 'completion' | 'pending'>('sector');

  // Drone state
  const [droneStops, setDroneStops] = useState<number>(2);
  const [droneProgress, setDroneProgress] = useState<number | null>(null);

  // MLOps state
  const [mlopsStep, setMlopsStep] = useState<number>(0);

  // LifeOS state
  const [lifeFocus, setLifeFocus] = useState<'Deep Work' | 'Research' | 'Recovery'>('Deep Work');

  const sampleDeals = [
    { sector: 'Enterprise AI', revenue: 142000 },
    { sector: 'Healthcare', revenue: 98000 },
    { sector: 'Logistics', revenue: 64000 },
  ];
  const sampleOrders = [
    { id: 'WO-101', status: 'Completed' },
    { id: 'WO-102', status: 'Completed' },
    { id: 'WO-103', status: 'Pending' },
    { id: 'WO-104', status: 'Completed' },
  ];

  return (
    <div className="space-y-4">
      {/* Execution Mode Banner */}
      <div className="rounded-xl border border-[#D4AF64]/40 bg-[#09140D] p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech rounded-full border border-[#D4AF64]/45 bg-[#D4AF64]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#D4AF64] uppercase">
            Mode: {badge.mode}
          </span>
        </div>
        <p className="mt-2 leading-relaxed text-[#A5B8AC]">{badge.note}</p>
      </div>

      {/* 1. EchoMind */}
      {experimentId === 'echomind' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4">
          <div className="flex flex-wrap gap-2">
            {['English', 'Telugu', 'Hindi', 'Malayalam'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setEchoLang(lang)}
                className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
                  echoLang === lang
                    ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                    : 'border-[#25432D] text-[#A5B8AC]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={echoText}
            onChange={(e) => setEchoText(e.target.value)}
            aria-label="Sample journal sentence"
            className="w-full rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-sm text-[#F2FFF3]"
          />
          <button
            type="button"
            onClick={() => {
              setEchoRun(true);
              unlockAchievement('language-specialist');
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-4 py-2 text-xs font-semibold text-[#050B08] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Inspect Prerecorded Output</span>
          </button>
          {echoRun && (
            <div className="rounded-xl border border-[#36D67A]/40 bg-[#102519]/60 p-3 text-xs text-[#D8FFC9]">
              <p>
                <strong>Language:</strong> {echoLang} · <strong>Detected Trajectory:</strong>{' '}
                Stress → Calm Recovery (EMS +0.18)
              </p>
              <p className="mt-1 text-[#A5B8AC]">
                3-Source RAG Retrieval: Wellness KB (Paced Breathing) + Past 7-day Recovery Pattern.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. TrustCheck AI */}
      {experimentId === 'trustcheck' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4">
          <input
            type="text"
            value={claimText}
            onChange={(e) => setClaimText(e.target.value)}
            aria-label="Sample factual statement"
            className="w-full rounded-xl border border-[#25432D] bg-[#09140D] px-3 py-2 text-sm text-[#F2FFF3]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setClaimChecked(true);
                unlockAchievement('truth-seeker');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-4 py-2 text-xs font-semibold text-[#050B08] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>View Recorded Evidence Trace</span>
            </button>
            <a
              href="https://trustcheckai-web.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF64]/50 px-4 py-2 text-xs text-[#D4AF64]"
            >
              <span>Open Live TrustCheck AI</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          {claimChecked && (
            <div className="rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-xs text-[#A5B8AC]">
              <p className="text-[#D8FFC9]">
                <strong>Pipeline Trace:</strong> GNews + Tavily Search → Top-5 Passage Ranking
                (3,600B cap) → Groq Structured Assessment → Citation Check.
              </p>
              <p className="mt-1">
                In the live Vercel app, every quoted claim must appear verbatim in retrieved source
                passages.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. Fake News Detection */}
      {experimentId === 'fakenews' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4">
          <input
            type="text"
            value={newsText}
            onChange={(e) => setNewsText(e.target.value)}
            aria-label="Sample headline"
            className="w-full rounded-xl border border-[#25432D] bg-[#09140D] px-3 py-2 text-sm text-[#F2FFF3]"
          />
          <button
            type="button"
            onClick={() => setNewsAnalyzed(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#A3FF85] px-4 py-2 text-xs font-semibold text-[#050B08] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Inspect TF-IDF Tokenization</span>
          </button>
          {newsAnalyzed && (
            <div className="rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-xs text-[#A5B8AC]">
              <p className="text-[#D8FFC9]">
                <strong>Normalized Tokens:</strong>{' '}
                {newsText
                  .toLowerCase()
                  .replace(/[^a-z\s]/g, '')
                  .split(/\s+/)
                  .filter((w) => w.length > 3)
                  .join(' · ')}
              </p>
              <p className="mt-1">
                Limitation: Classical TF-IDF models rely on lexical cues from historical training
                corpora rather than live web evidence retrieval.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 4. Sign Language Recognition */}
      {experimentId === 'signlanguage' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4">
          <p className="text-xs text-[#A5B8AC]">Select a verified gesture class:</p>
          <div className="flex flex-wrap gap-2">
            {(['Hello', 'Thank You', 'I Love You'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSignSample(g)}
                className={`rounded-full border px-3.5 py-1.5 text-xs cursor-pointer ${
                  signSample === g
                    ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                    : 'border-[#25432D] text-[#A5B8AC]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-xs text-[#D8FFC9]">
            <p>
              <strong>Selected Class:</strong> {signSample}
            </p>
            <p className="mt-1 text-[#A5B8AC]">
              SignWordNet Pipeline: MediaPipe Hand ROI → ResNet-18 Backbone → Gated Residual
              Adaptation → Grad-CAM Finger Joint Attribution.
            </p>
          </div>
        </div>
      )}

      {/* 5. PhysioGraph */}
      {experimentId === 'physiograph' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <p className="text-[#D8FFC9]">
            <strong>Synthetic 24h Window Walkthrough:</strong> Combines Graph Attention (spatial
            vital coupling) with Causal TCN (31h receptive field) across 6h, 8h, and 12h horizons.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg border border-[#25432D] bg-[#09140D] p-2.5">
              <span className="text-[#6E8577]">AUROC</span>
              <p className="mt-0.5 font-display text-base font-bold text-[#A3FF85]">82.64%</p>
            </div>
            <div className="rounded-lg border border-[#25432D] bg-[#09140D] p-2.5">
              <span className="text-[#6E8577]">AUPRC</span>
              <p className="mt-0.5 font-display text-base font-bold text-[#A3FF85]">0.1853</p>
            </div>
            <div className="rounded-lg border border-[#25432D] bg-[#09140D] p-2.5">
              <span className="text-[#6E8577]">Windows</span>
              <p className="mt-0.5 font-display text-base font-bold text-[#F2FFF3]">845,689</p>
            </div>
            <div className="rounded-lg border border-[#25432D] bg-[#09140D] p-2.5">
              <span className="text-[#6E8577]">Prevalence</span>
              <p className="mt-0.5 font-display text-base font-bold text-[#D4AF64]">~1.30%</p>
            </div>
          </div>
        </div>
      )}

      {/* 6. StratDeck */}
      {experimentId === 'stratdeck' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <div className="flex items-center justify-between text-[#D8FFC9]">
            <span>
              <strong>Turn:</strong> {round} · <strong>Cumulative Reward:</strong>{' '}
              {reward >= 0 ? `+${reward.toFixed(2)}` : reward.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => {
                setRound(1);
                setReward(0);
                setLastAction(null);
              }}
              className="inline-flex items-center gap-1 text-[#A5B8AC] hover:text-[#A3FF85] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Aggressive Bid (+0.45)', delta: 0.45 },
              { label: 'Balanced Hold (+0.20)', delta: 0.2 },
              { label: 'Masked Illegal Move (Blocked)', delta: 0, disabled: true },
            ].map((act) => (
              <button
                key={act.label}
                type="button"
                disabled={act.disabled}
                onClick={() => {
                  setRound((r) => r + 1);
                  setReward((rw) => rw + act.delta);
                  setLastAction(act.label);
                  unlockAchievement('strategic-thinker');
                }}
                className="rounded-full border border-[#25432D] bg-[#102519] px-3 py-1.5 text-xs text-[#D8FFC9] disabled:opacity-40 cursor-pointer"
              >
                {act.label}
              </button>
            ))}
          </div>
          {lastAction && (
            <p className="text-[#A5B8AC]">
              Agent logged <strong>{lastAction}</strong> and updated opponent behavioral profile
              for DDA calibration.
            </p>
          )}
        </div>
      )}

      {/* 7. Monday BI Agent */}
      {experimentId === 'mondaybi' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBiQuery('sector')}
              className={`rounded-full border px-3 py-1 cursor-pointer ${
                biQuery === 'sector'
                  ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                  : 'border-[#25432D] text-[#A5B8AC]'
              }`}
            >
              Top Revenue Sector?
            </button>
            <button
              type="button"
              onClick={() => setBiQuery('completion')}
              className={`rounded-full border px-3 py-1 cursor-pointer ${
                biQuery === 'completion'
                  ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                  : 'border-[#25432D] text-[#A5B8AC]'
              }`}
            >
              Completion Rate?
            </button>
            <button
              type="button"
              onClick={() => setBiQuery('pending')}
              className={`rounded-full border px-3 py-1 cursor-pointer ${
                biQuery === 'pending'
                  ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                  : 'border-[#25432D] text-[#A5B8AC]'
              }`}
            >
              Pending Work Orders?
            </button>
          </div>
          <div className="rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-[#D8FFC9]">
            {biQuery === 'sector' &&
              (() => {
                const top = [...sampleDeals].sort((a, b) => b.revenue - a.revenue)[0];
                return `Deterministic Calculation: ${top.sector} leads with $${top.revenue.toLocaleString()} across sample Deals.`;
              })()}
            {biQuery === 'completion' &&
              (() => {
                const done = sampleOrders.filter((o) => o.status === 'Completed').length;
                return `Deterministic Calculation: ${Math.round((done / sampleOrders.length) * 100)}% (${done}/${sampleOrders.length} sample work orders completed).`;
              })()}
            {biQuery === 'pending' &&
              (() => {
                const pending = sampleOrders.filter((o) => o.status === 'Pending').length;
                return `Deterministic Calculation: ${pending} pending work order in sample dataset.`;
              })()}
          </div>
        </div>
      )}

      {/* 8. Drone Delivery */}
      {experimentId === 'drone' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-[#A5B8AC]">
              Delivery Stops:
              <select
                value={droneStops}
                onChange={(e) => setDroneStops(Number(e.target.value))}
                className="ml-2 rounded-lg border border-[#25432D] bg-[#09140D] px-2 py-1 text-[#F2FFF3]"
              >
                <option value={2}>2 Stops (Hanamkonda)</option>
                <option value={3}>3 Stops (Hanamkonda)</option>
                <option value={4}>4 Stops (Hanamkonda)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                setDroneProgress(100);
                unlockAchievement('flight-commander');
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF85] px-4 py-1.5 font-semibold text-[#050B08] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Simulated Flight</span>
            </button>
          </div>
          {droneProgress !== null && (
            <div className="rounded-xl border border-[#36D67A]/40 bg-[#102519]/60 p-3 text-[#D8FFC9]">
              Simulated round trip complete: {droneStops} stops · 15 m/s cruise · 124 no-fly
              polygons avoided · Estimated charge remaining: {92 - droneStops * 4}%.
            </div>
          )}
        </div>
      )}

      {/* 9. MLOps Pipeline */}
      {experimentId === 'mlops' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <button
            type="button"
            onClick={() => {
              setMlopsStep(4);
              unlockAchievement('infra-engineer');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#A3FF85] px-4 py-1.5 font-semibold text-[#050B08] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Execute Sample Batch Run</span>
          </button>
          {mlopsStep > 0 && (
            <pre className="overflow-x-auto rounded-xl border border-[#25432D] bg-[#09140D] p-3 font-mono-tech text-[11px] text-[#A3FF85]">
              {JSON.stringify(
                {
                  stage: 'completed',
                  rows_ingested: 240,
                  schema_valid: true,
                  rolling_window: 14,
                  signal: 'NEUTRAL_HOLD',
                },
                null,
                2,
              )}
            </pre>
          )}
        </div>
      )}

      {/* 10. LifeOS */}
      {experimentId === 'lifeos' && (
        <div className="space-y-3 rounded-xl border border-[#25432D] bg-[#050B08]/75 p-4 text-xs">
          <div className="flex flex-wrap gap-2">
            {(['Deep Work', 'Research', 'Recovery'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLifeFocus(mode)}
                className={`rounded-full border px-3 py-1 cursor-pointer ${
                  lifeFocus === mode
                    ? 'border-[#A3FF85] bg-[#102519] text-[#A3FF85]'
                    : 'border-[#25432D] text-[#A5B8AC]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-[#25432D] bg-[#09140D] p-3 text-[#D8FFC9]">
            Sample Objective Plan ({lifeFocus}): Allocated 90-min focus block with deterministic
            calendar conflict check and local Ollama summary.
          </div>
        </div>
      )}
    </div>
  );
}
