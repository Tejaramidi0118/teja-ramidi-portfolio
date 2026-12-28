import { useEffect, useRef, useState } from 'react';
import { COMPANION_TIMINGS } from '../companionConfig';

export function useCompanionIdle(
  enabled: boolean,
  onSleep: () => void,
  onWake: () => void,
) {
  const [lowPower, setLowPower] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const lastActivityRef = useRef<number>(Date.now());
  const sleepingRef = useRef(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const wakeUp = () => {
      if (document.hidden) return;
      lastActivityRef.current = Date.now();
      setLowPower(false);
      if (sleepingRef.current) {
        sleepingRef.current = false;
        setSleeping(false);
        onWake();
      }
    };

    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((evt) => window.addEventListener(evt, wakeUp, { passive: true }));

    const interval = window.setInterval(() => {
      if (document.hidden) return;
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= COMPANION_TIMINGS.sleepAfterMs && !sleepingRef.current) {
        sleepingRef.current = true;
        setSleeping(true);
        onSleep();
      }
      if (idleMs >= COMPANION_TIMINGS.lowPowerAfterMs) {
        setLowPower(true);
      }
    }, 2000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, wakeUp));
      window.clearInterval(interval);
    };
  }, [enabled, onSleep, onWake]);

  return { sleeping, lowPower };
}
