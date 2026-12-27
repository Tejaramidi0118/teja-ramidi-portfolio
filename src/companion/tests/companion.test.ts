import { describe, expect, it } from 'vitest';
import {
  ENABLE_NEXUS_COMPANION,
  PROJECT_COMPANION_ACCENTS,
  getCompanionSize,
} from '../companionConfig';
import { getDefaultCompanionPosition } from '../hooks/useCompanionDrag';
import { canTransitionState } from '../NexusStateMachine';

describe('Miniature NEXUS Companion', () => {
  it('exposes ENABLE_NEXUS_COMPANION flag and responsive sizes', () => {
    expect(ENABLE_NEXUS_COMPANION).toBe(true);
    expect(getCompanionSize(375)).toBe(64);
    expect(getCompanionSize(768)).toBe(84);
    expect(getCompanionSize(1440)).toBe(108);
  });

  it('enforces state machine priorities and transitions', () => {
    expect(canTransitionState('idle', 'dragged')).toBe(true);
    expect(canTransitionState('dragged', 'looking')).toBe(false);
    expect(canTransitionState('sleeping', 'waking')).toBe(true);
    expect(canTransitionState('portal', 'idle')).toBe(false);
    expect(canTransitionState('portal', 'curious')).toBe(false);
  });

  it('maps project accents and computes safe default corner position', () => {
    expect(PROJECT_COMPANION_ACCENTS.echomind).toBe('#22D3EE');
    expect(PROJECT_COMPANION_ACCENTS.stratdeck).toBe('#D4AF64');
    const pos = getDefaultCompanionPosition(1440, 900, 108);
    expect(pos.x).toBeGreaterThan(1200);
    expect(pos.y).toBeGreaterThan(700);
  });
});
