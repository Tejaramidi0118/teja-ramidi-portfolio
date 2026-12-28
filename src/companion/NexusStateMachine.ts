export type CompanionState =
  | 'entering'
  | 'idle'
  | 'looking'
  | 'curious'
  | 'greeting'
  | 'happy'
  | 'thinking'
  | 'sleeping'
  | 'waking'
  | 'dragged'
  | 'returning'
  | 'celebrating'
  | 'portal'
  | 'hidden';

const STATE_PRIORITY: Record<CompanionState, number> = {
  hidden: 100,
  portal: 95,
  dragged: 90,
  entering: 80,
  celebrating: 70,
  greeting: 65,
  happy: 60,
  waking: 55,
  thinking: 50,
  returning: 45,
  curious: 40,
  looking: 30,
  idle: 10,
  sleeping: 5,
};

export function canTransitionState(current: CompanionState, next: CompanionState): boolean {
  if (current === next) return false;
  if (next === 'hidden' || next === 'portal' || next === 'dragged') return true;
  if (current === 'hidden' && next !== 'entering' && next !== 'idle') return false;
  if (current === 'portal') return false;
  // Waking can interrupt sleeping; idle/returning can replace finished transient states
  if (current === 'sleeping' && next === 'waking') return true;
  if (next === 'idle') return true;
  return STATE_PRIORITY[next] >= STATE_PRIORITY[current];
}
