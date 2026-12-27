import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Branch {
  p0: [number, number];
  c1: [number, number];
  c2: [number, number];
  p1: [number, number];
  color: 'emerald' | 'mint' | 'gold';
  width: number;
  phase: number;
  isSacred?: boolean;
}

export function EmeraldParticleNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let branches: Branch[] = [];
    let rafId = 0;
    let paused = document.hidden;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const buildBranches = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cy = height * 0.52;

      // Loki-inspired Sacred Timeline: intertwined central energy river + tangent branching tendrils
      branches = [
        // 3 intertwined Sacred Timeline strands
        {
          p0: [-0.04 * width, cy],
          c1: [0.3 * width, cy - 0.05 * height],
          c2: [0.7 * width, cy + 0.05 * height],
          p1: [1.04 * width, cy - 0.01 * height],
          color: 'mint',
          width: 1.9,
          phase: 0,
          isSacred: true,
        },
        {
          p0: [-0.04 * width, cy + 4],
          c1: [0.32 * width, cy + 0.04 * height],
          c2: [0.68 * width, cy - 0.04 * height],
          p1: [1.04 * width, cy + 0.01 * height],
          color: 'emerald',
          width: 1.4,
          phase: 1.1,
          isSacred: true,
        },
        {
          p0: [-0.04 * width, cy - 3],
          c1: [0.28 * width, cy - 0.02 * height],
          c2: [0.72 * width, cy + 0.02 * height],
          p1: [1.04 * width, cy],
          color: 'gold',
          width: 0.9,
          phase: 2.2,
          isSacred: true,
        },

        // Tangent upward branches forking off the Sacred Timeline
        {
          p0: [0.18 * width, cy - 0.01 * height],
          c1: [0.34 * width, cy - 0.03 * height],
          c2: [0.46 * width, cy - 0.28 * height],
          p1: [0.88 * width, cy - 0.42 * height],
          color: 'emerald',
          width: 1.25,
          phase: 0.6,
        },
        {
          p0: [0.44 * width, cy - 0.16 * height],
          c1: [0.58 * width, cy - 0.22 * height],
          c2: [0.74 * width, cy - 0.22 * height],
          p1: [1.02 * width, cy - 0.29 * height],
          color: 'mint',
          width: 0.9,
          phase: 1.7,
        },
        {
          p0: [0.52 * width, cy + 0.01 * height],
          c1: [0.64 * width, cy - 0.01 * height],
          c2: [0.76 * width, cy - 0.14 * height],
          p1: [1.03 * width, cy - 0.17 * height],
          color: 'gold',
          width: 0.85,
          phase: 2.9,
        },

        // Tangent downward branches forking off the Sacred Timeline
        {
          p0: [0.26 * width, cy + 0.01 * height],
          c1: [0.42 * width, cy + 0.03 * height],
          c2: [0.54 * width, cy + 0.28 * height],
          p1: [0.94 * width, cy + 0.43 * height],
          color: 'emerald',
          width: 1.25,
          phase: 1.4,
        },
        {
          p0: [0.54 * width, cy + 0.18 * height],
          c1: [0.68 * width, cy + 0.24 * height],
          c2: [0.82 * width, cy + 0.24 * height],
          p1: [1.04 * width, cy + 0.3 * height],
          color: 'gold',
          width: 0.85,
          phase: 3.1,
        },
        {
          p0: [0.1 * width, cy],
          c1: [0.2 * width, cy + 0.04 * height],
          c2: [0.26 * width, cy + 0.22 * height],
          p1: [0.48 * width, cy + 0.38 * height],
          color: 'emerald',
          width: 0.9,
          phase: 2.5,
        },
      ];
    };

    buildBranches();

    const draw = (now: number) => {
      if (paused) return;
      const t = now * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < branches.length; i++) {
        const b = branches[i];
        const wave = reducedMotion ? 0 : Math.sin(t * 0.55 + b.phase) * 6;
        const px = pointer.x * (b.isSacred ? 10 : 18);
        const py = pointer.y * (b.isSacred ? 8 : 16) + wave;

        ctx.beginPath();
        ctx.moveTo(b.p0[0] + px, b.p0[1] + py);
        ctx.bezierCurveTo(
          b.c1[0] + px,
          b.c1[1] + py,
          b.c2[0] + px,
          b.c2[1] + py,
          b.p1[0] + px,
          b.p1[1] + py,
        );

        // Outer Loki bloom pass
        ctx.strokeStyle =
          b.color === 'gold'
            ? 'rgba(212, 175, 100, 0.08)'
            : b.color === 'mint'
              ? 'rgba(163, 255, 133, 0.14)'
              : 'rgba(54, 214, 122, 0.12)';
        ctx.lineWidth = b.width * 5;
        ctx.stroke();

        // Core filament pass
        ctx.strokeStyle =
          b.color === 'gold'
            ? 'rgba(212, 175, 100, 0.32)'
            : b.color === 'mint'
              ? 'rgba(163, 255, 133, 0.42)'
              : 'rgba(54, 214, 122, 0.32)';
        ctx.lineWidth = b.width;
        ctx.stroke();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX / Math.max(width, 1) - 0.5;
      pointer.targetY = e.clientY / Math.max(height, 1) - 0.5;
    };
    const onResize = () => {
      buildBranches();
      if (reducedMotion) draw(performance.now());
    };
    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !reducedMotion) rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) draw(performance.now());
    else rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
    />
  );
}
