# AI Lab Implementation Log

**Branch:** `feature/interactive-ai-lab` (branched from `main` at `5180fe7`)

## Phase Completion Tracker

| Phase | Scope | Status | Notes |
| --- | --- | --- | --- |
| Phase 0 | Repo audit, branch isolation, baseline | Complete | Branched from `main` (`5180fe7`) |
| Phase 1 | Experience Selector, routing, `ENABLE_AI_LAB` | Complete | `/`, `/classic/*`, `/lab` + lazy isolation |
| Phase 2 | 3D AI Research Campus (10 destinations) | Complete | Distinct modular architecture, walkways, instanced trees |
| Phase 3 | NEXUS robot, physics & camera | Complete | `HoverPhysics.ts`, cylinder colliders, damped isometric rig |
| Phase 4 | Interactive workstations & project modal | Complete | Central Command, Comms Center, 8 Project Labs |
| Phase 5 | 10 Interactive AI Experiments & adapter | Complete | Clearly labelled execution modes (`Verified Prerecorded Example` / `Interactive Simulation`) |
| Phase 6 | NEXUS AI Assistant, tool calling & A* | Complete | Allowlisted tools, occupancy grid A*, Local Command Mode, RL training script |
| Phase 7 | Achievements, minimap, tours, audio, HUD | Complete | 10 badges, localStorage persistence, 3 tours, Web Audio muted by default |
| Phase 8 | Quality settings, unit/E2E tests & QA | Complete | `AUTO/LOW/MEDIUM/HIGH`, Battery-saver, Vitest + Playwright |

## Commands
- `npm run dev` — Start local Vite dev server
- `npm run dev:lab` — Open directly into `/lab`
- `npm run test` — Run Vitest unit tests (`src/ai-lab/tests/lab.test.ts`)
- `npm run test:e2e` — Run Playwright browser integration tests (`tests/portfolio.spec.ts`)
- `npm run typecheck` / `npm run lint` / `npm run build`
- `python3 experiments/rl-navigation/train_and_eval.py` — Run standalone Q-learning campus navigation baseline

## Disabling AI Lab
Set `ENABLE_AI_LAB = false` in `src/shared/config/features.ts` to bypass the Experience Selector and boot directly into Classic Portfolio without loading any AI Lab modules.
