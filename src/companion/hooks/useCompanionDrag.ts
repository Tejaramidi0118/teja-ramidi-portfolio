import { useCallback, useEffect, useRef, useState } from 'react';
import type { CompanionPosition } from './useCompanionPreferences';

interface UseCompanionDragOptions {
  size: number;
  savedPosition: CompanionPosition | null;
  onSavePosition: (pos: CompanionPosition | null) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

export function getDefaultCompanionPosition(
  vw: number,
  vh: number,
  size: number,
): CompanionPosition {
  const rightOffset = vw < 768 ? 16 : 28;
  const bottomOffset = vw < 768 ? 88 : 28; // Clear mobile bottom NavDock
  return {
    x: Math.max(16, vw - size - rightOffset),
    y: Math.max(76, vh - size - bottomOffset),
  };
}

function clampToSafeZone(
  x: number,
  y: number,
  vw: number,
  vh: number,
  size: number,
): CompanionPosition {
  const minX = vw >= 768 ? 72 : 12; // Clear left SocialRail on desktop/tablet
  const maxX = Math.max(minX, vw - size - 14);
  const minY = 76; // Clear TopBar
  const maxY = Math.max(minY, vh - size - 18);

  const cx = Math.max(minX, Math.min(maxX, x));
  let cy = Math.max(minY, Math.min(maxY, y));

  // Avoid overlapping the bottom-center NavDock pill
  const dockZoneLeft = vw / 2 - 190 - size;
  const dockZoneRight = vw / 2 + 190;
  const dockZoneTop = vh - 96 - size;
  if (cy > dockZoneTop && cx > dockZoneLeft && cx < dockZoneRight) {
    cy = Math.max(minY, dockZoneTop - 8);
  }

  return { x: Math.round(cx), y: Math.round(cy) };
}

export function useCompanionDrag({
  size,
  savedPosition,
  onSavePosition,
  onDragStart,
  onDragEnd,
}: UseCompanionDragOptions) {
  const [pos, setPos] = useState<CompanionPosition>(() => {
    if (typeof window === 'undefined') return { x: 1200, y: 700 };
    if (savedPosition) {
      return clampToSafeZone(
        savedPosition.x,
        savedPosition.y,
        window.innerWidth,
        window.innerHeight,
        size,
      );
    }
    return getDefaultCompanionPosition(window.innerWidth, window.innerHeight, size);
  });

  const [isDragging, setIsDragging] = useState(false);
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const dragMeta = useRef<{
    active: boolean;
    moved: boolean;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    lastClientX: number;
    lastClientY: number;
    lastTime: number;
  }>({
    active: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastTime: 0,
  });

  // Keep inside viewport on window resize or savedPosition change
  useEffect(() => {
    const sync = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setPos(() =>
        savedPosition
          ? clampToSafeZone(savedPosition.x, savedPosition.y, vw, vh, size)
          : getDefaultCompanionPosition(vw, vh, size),
      );
      if (savedPosition === null) {
        setPos(getDefaultCompanionPosition(vw, vh, size));
      }
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [size, savedPosition]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      dragMeta.current = {
        active: true,
        moved: false,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: pos.x,
        originY: pos.y,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        lastTime: performance.now(),
      };
      velocityRef.current = { vx: 0, vy: 0 };
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [pos.x, pos.y],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const m = dragMeta.current;
      if (!m.active) return;

      const dx = e.clientX - m.startClientX;
      const dy = e.clientY - m.startClientY;

      if (!m.moved && Math.hypot(dx, dy) > 6) {
        m.moved = true;
        setIsDragging(true);
        onDragStart();
      }

      if (m.moved) {
        const now = performance.now();
        const dt = Math.max(8, now - m.lastTime);
        velocityRef.current = {
          vx: ((e.clientX - m.lastClientX) / dt) * 16,
          vy: ((e.clientY - m.lastClientY) / dt) * 16,
        };
        m.lastClientX = e.clientX;
        m.lastClientY = e.clientY;
        m.lastTime = now;

        const next = clampToSafeZone(
          m.originX + dx,
          m.originY + dy,
          window.innerWidth,
          window.innerHeight,
          size,
        );
        setPos(next);
      }
    },
    [onDragStart, size],
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent): boolean => {
      const m = dragMeta.current;
      if (!m.active) return false;
      m.active = false;
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);

      if (m.moved) {
        setIsDragging(false);
        const inertiaX = pos.x + velocityRef.current.vx * 3.5;
        const inertiaY = pos.y + velocityRef.current.vy * 3.5;
        const settled = clampToSafeZone(
          inertiaX,
          inertiaY,
          window.innerWidth,
          window.innerHeight,
          size,
        );
        setPos(settled);
        onSavePosition(settled);
        onDragEnd();
        return true; // Was a drag, not a click
      }
      return false;
    },
    [onDragEnd, onSavePosition, pos.x, pos.y, size],
  );

  const resetPosition = useCallback(() => {
    const def = getDefaultCompanionPosition(window.innerWidth, window.innerHeight, size);
    setPos(def);
    onSavePosition(null);
  }, [onSavePosition, size]);

  return {
    pos,
    isDragging,
    velocityRef,
    onPointerDown,
    onPointerMove,
    finishDrag,
    resetPosition,
  };
}
