import { useEffect, useRef } from 'react';

export interface CursorTrackingData {
  nx: number; // -1..1 relative to companion center
  ny: number; // -1..1 relative to companion center
  near: boolean;
}

export function useCursorTracking(
  enabled: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
) {
  const dataRef = useRef<CursorTrackingData>({ nx: 0, ny: 0, near: false });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) return;

    const onPointerMove = (e: PointerEvent) => {
      const el = anchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      const nx = Math.max(-1, Math.min(1, dx / 360));
      const ny = Math.max(-1, Math.min(1, -dy / 360));
      dataRef.current = {
        nx,
        ny,
        near: dist < 170,
      };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [enabled, anchorRef]);

  return dataRef;
}
