# Classic Portfolio — Cinematic Introduction, Project Multiverse & Restored Timeline

Branch: `feature/classic-cinematic-multiverse`  
Isolated Worktree: `/Users/tejaramidi/Documents/Teja Documents/Teja/Portfolio-classic-multiverse`

## 1. Architecture Overview

Three independent, feature-flagged enhancements coexist cleanly inside Classic Portfolio without modifying the ongoing AI Lab worktree:

1. **The Self-Building Portfolio (`src/cinematic/intro/`)**
   - `PortfolioAssembly.tsx` & `ParticleConvergence.tsx`
   - 7-stage entrance (~2.9s, hard cap < 4s): void particles → curved orbital particle convergence into the `TRMonogram` → outward energy filaments & identity initialization → temporary dashed wireframe outlines → staggered hero typography → NavDock assembly → system ready.
   - Plays once per session (`sessionStorage` key `tr_classic_intro_seen_v1`), only on Classic Home (`/`). Never plays on direct links (`/projects`, `/about`, `/skills`, `/contact`).
   - Supports `Skip Intro` button, `Escape` key, `Replay intro` button on Home, and `prefers-reduced-motion`.

2. **The Project Multiverse (`src/cinematic/multiverse/`)**
   - `MultiverseCanvas.tsx`: Single lazy-loaded Three.js `<Canvas>` (`12.96 kB` chunk) behind the Projects carousel, respecting `useAdaptiveQuality()` (`high` | `medium` | `low`) and `usePageVisibility()`.
   - `presets/universePresets.ts`: Maps each existing project (`trustcheck-ai`, `echomind`, `stratdeck`, `physiograph`, `sign-language-translation`, `drone-delivery-system`, `lifeos`, `urban-heat-island`) plus `default` to its own atmospheric glow, fog color, accent palette, and 3D environment type.
   - `environments/`: Procedural 3D environments (`TrustCheckEnvironment`, `EchoMindEnvironment`, `StratDeckEnvironment`, `PhysioGraphEnvironment`, `VisionEnvironment`, `DroneEnvironment`, `LifeOSEnvironment`, `DefaultEnvironment`) with explicit geometry disposal on unmount.
   - `UniverseTransition.tsx`: 5-stage 760ms universe transition (contraction → collapse → color shift → expansion → stabilization) with clean cancellation on rapid navigation.
   - `PortalEffect.tsx`: Emerald portal iris reveal when entering `/projects`.
   - Background dims smoothly (`opacity: 0.38`) and slows motion when `CaseStudyModal` opens, and all multiverse CSS variables (`--universe-primary`, `--universe-secondary`, `--universe-accent`) are strictly scoped to the `ProjectsPage` `<section>` with zero global leakage.

3. **Restored About Me Interactive Branching Timeline (`src/components/timeline/`, `src/data/timeline.ts`)**
   - **Root cause of disappearance**: `feature/classic-cinematic-multiverse` was branched from `main` (`5180fe7`), whereas the experimental 3D branching timeline existed only on `feature/emerald-timeline` (`2061306`).
   - **Fix**: Recovered `src/components/timeline/*`, `src/data/timeline.ts`, and `src/pages/AboutPage.tsx` from `feature/emerald-timeline`, wired `ENABLE_EMERALD_TIMELINE` to `src/cinematic/shared/featureFlags.ts`, and verified all 6 milestones (`WHERE IT BEGAN`, `BUILDING FOUNDATIONS`, `ENTERING ARTIFICIAL INTELLIGENCE`, `MACHINE LEARNING`, `ADVANCED ARTIFICIAL INTELLIGENCE`, `GENERATIVE AND AGENTIC AI`) plus the `"Still evolving."` finale.
   - Previously removed items (`FlowRead`, `EY internship`, dedicated `Research` section, and physiological graph) remain absent.

## 2. Independent Feature Flags

Defined in `src/cinematic/shared/featureFlags.ts`:

```ts
export const ENABLE_CINEMATIC_INTRO = true;
export const ENABLE_PROJECT_MULTIVERSE = true;
export const ENABLE_UNIVERSE_PORTALS = true;
export const ENABLE_ADAPTIVE_QUALITY = true;
export const ENABLE_EMERALD_TIMELINE = true;
```

## 3. Production Bundle Comparison

| Chunk | Baseline (`main`) | `feature/classic-cinematic-multiverse` | Notes |
| --- | --- | --- | --- |
| `index.js` | `41.97 kB` | `45.41 kB` | `+3.44 kB` for intro & flags |
| `ProjectsPage.js` | `31.96 kB` | `14.67 kB` | Split cleanly |
| `MultiverseCanvas.js` | — | `12.96 kB` | Lazy-loaded on `/projects` only |
| `TimelineScene.js` | — | `7.81 kB` | Lazy-loaded on `/about` only |
| `three-vendor.js` | `1,110.76 kB` | `1,118.58 kB` | Shared Three.js chunk |

## 4. Verification Summary

- `tsc --noEmit`: 0 errors
- `eslint .`: 0 errors
- `vite build`: 1.77s, 0 errors
- Playwright E2E (`tests/portfolio.spec.ts` on `http://127.0.0.1:4174`): **5 / 5 passed** (multi-page NavDock & browser history, Project Multiverse switching & CaseStudyModal dimming, Self-building intro skip/replay/direct-URL, Restored About Me 6-milestone timeline + finale, 9 responsive viewports + `prefers-reduced-motion`).
