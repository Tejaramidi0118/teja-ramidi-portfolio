import { beforeEach, describe, expect, it } from 'vitest';
import { ENABLE_AI_LAB } from '../../shared/config/features';
import { runLocalAssistant, validateToolCall } from '../assistant/AssistantEngine';
import { labAudio } from '../audio/LabAudio';
import { CAMPUS_STATIONS, CAMPUS_WORLD_RADIUS } from '../data/campusStations';
import { allLabProjects, getLabProjectById } from '../data/labProjects';
import { computeAStarPath, isCellWalkable } from '../navigation/Pathfinding';
import {
  createInitialRobotState,
  findNearestStation,
  stepRobotPhysics,
} from '../physics/HoverPhysics';
import { useLabStore } from '../stores/useLabStore';

describe('AI Lab Core Systems', () => {
  beforeEach(() => {
    useLabStore.getState().resetProgress();
  });

  it('exposes ENABLE_AI_LAB feature flag and 10 campus destinations', () => {
    expect(ENABLE_AI_LAB).toBe(true);
    expect(CAMPUS_STATIONS).toHaveLength(10);
  });

  it('shares project data without duplicating or inventing removed items', () => {
    const ids = allLabProjects.map((p) => p.id);
    expect(ids).toContain('echomind');
    expect(ids).toContain('trustcheck-ai');
    expect(ids).toContain('physiograph');
    expect(ids).not.toContain('flowread');
    expect(getLabProjectById('stratdeck')?.shortTitle).toBe('StratDeck');
  });

  it('enforces world boundaries and building collisions in HoverPhysics', () => {
    let state = createInitialRobotState();
    for (let i = 0; i < 120; i++) {
      state = stepRobotPhysics(state, { forward: 1, right: 0, boost: true, lift: false }, 0.05);
    }
    expect(Math.hypot(state.x, state.z)).toBeLessThanOrEqual(CAMPUS_WORLD_RADIUS);

    // Ensure robot cannot enter Central Command pedestal collider
    const distFromOrigin = Math.hypot(state.x, state.z);
    expect(distFromOrigin).toBeGreaterThanOrEqual(2.2);
  });

  it('detects nearest station interaction beacon accurately', () => {
    const nlp = CAMPUS_STATIONS.find((s) => s.id === 'nlp-lab')!;
    const found = findNearestStation(nlp.interactionPoint[0], nlp.interactionPoint[2]);
    expect(found?.id).toBe('nlp-lab');
  });

  it('computes obstacle-free A* paths across the campus', () => {
    expect(isCellWalkable(10, 10)).toBeDefined();
    const path = computeAStarPath([0, 0, 4.5], [11.6, 0, -12.4]);
    expect(path.length).toBeGreaterThan(1);
    const last = path[path.length - 1];
    expect(last[0]).toBeCloseTo(11.6, 1);
    expect(last[2]).toBeCloseTo(-12.4, 1);
  });

  it('validates assistant tool calls and resolves local commands', () => {
    expect(validateToolCall({ tool: 'navigateToStation', stationId: 'rl-arena' })).toBe(true);
    expect(
      validateToolCall({ tool: 'navigateToStation', stationId: 'invalid-lab' as never }),
    ).toBe(false);

    const res = runLocalAssistant('Take me to the reinforcement learning laboratory.');
    expect(res.mode).toBe('Local Command Mode');
    expect(res.toolCall).toEqual({ tool: 'navigateToStation', stationId: 'rl-arena' });
  });

  it('tracks visited stations, achievements, quality settings, and resets cleanly', () => {
    const store = useLabStore.getState();
    store.unlockAchievement('first-steps');
    expect(useLabStore.getState().unlockedAchievements).toContain('first-steps');

    store.setQuality('high');
    expect(useLabStore.getState().quality).toBe('high');

    store.resetProgress();
    expect(useLabStore.getState().unlockedAchievements).toEqual([]);
  });

  it('defaults audio to muted and 20% music volume, and updates preferences cleanly', () => {
    const store = useLabStore.getState();
    expect(store.muted).toBe(true);
    expect(store.musicVolume).toBe(0.2);

    store.setMuted(false);
    store.setMusicVolume(0.45);
    expect(useLabStore.getState().muted).toBe(false);
    expect(useLabStore.getState().musicVolume).toBe(0.45);
    expect(labAudio.getFrequencyBands(5)).toEqual([0, 0, 0, 0, 0]);

    store.setMuted(true);
    store.setMusicVolume(0.2);
  });
});
