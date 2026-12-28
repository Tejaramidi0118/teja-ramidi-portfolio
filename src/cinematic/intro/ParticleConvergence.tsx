import { useEffect, useRef } from 'react';
import { useAdaptiveQuality } from '../shared/useAdaptiveQuality';

interface ConvergingParticle {
  startX: number;
  startY: number;
  angle: number;
  radius: number;
  speed: number;
  isGold: boolean;
  size: number;
}

export function ParticleConvergence({ elapsedMs }: { elapsedMs: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quality = useAdaptiveQuality();
  const elapsedRef = useRef(elapsedMs);
  elapsedRef.current = elapsedMs;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.5 : 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = quality === 'low' ? 28 : quality === 'medium' ? 56 : 90;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxR = Math.hypot(cx, cy);

    const particles: ConvergingParticle[] = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.2;
      const radius = maxR * (0.35 + ((i * 37) % 65) / 100);
      return {
        startX: cx + Math.cos(angle) * radius,
        startY: cy + Math.sin(angle) * radius,
        angle,
        radius,
        speed: 0.75 + (i % 4) * 0.15,
        isGold: i % 6 === 0,
        size: i % 3 === 0 ? 2.2 : 1.4,
      };
    });

    // Outward wireframe target anchors (TopBar, Hero Left, Emerald Core Right, NavDock)
    const anchors: Array<[number, number]> = [
      [width * 0.15, 42],
      [width * 0.85, 42],
      [width * 0.25, height * 0.45],
      [width * 0.72, height * 0.48],
      [width * 0.5, height - 48],
    ];

    let rafId = 0;

    const render = () => {
      const ms = elapsedRef.current;
      ctx.clearRect(0, 0, width, height);

      // Stage 1-2: Void & Energy Convergence (0 - 950ms)
      const convT = Math.max(0, Math.min(1, (ms - 250) / 700));
      const easeConv = 1 - Math.pow(1 - convT, 3);

      for (const p of particles) {
        const curR = p.radius * (1 - easeConv * 0.96);
        const swirl = p.angle + easeConv * 2.4 * p.speed;
        const x = cx + Math.cos(swirl) * curR;
        const y = cy + Math.sin(swirl) * curR;

        const alpha = ms < 1450 ? 0.75 : Math.max(0, 1 - (ms - 1450) / 550) * 0.75;
        if (alpha <= 0.01) continue;

        ctx.fillStyle = p.isGold
          ? `rgba(212, 175, 100, ${alpha})`
          : `rgba(163, 255, 133, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stage 3-4: Outward energy filaments to interface positions (800 - 2000ms)
      if (ms >= 800 && ms <= 2300) {
        const filT = Math.min(1, (ms - 800) / 550);
        const fadeOut = ms > 1750 ? Math.max(0, 1 - (ms - 1750) / 550) : 1;
        ctx.lineWidth = 1.1;

        anchors.forEach(([ax, ay], idx) => {
          const ex = cx + (ax - cx) * filT;
          const ey = cy + (ay - cy) * filT;
          ctx.strokeStyle =
            idx % 2 === 0
              ? `rgba(163, 255, 133, ${0.42 * fadeOut})`
              : `rgba(212, 175, 100, ${0.35 * fadeOut})`;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo(cx + (ax - cx) * 0.35, cy - 40, ex, ey);
          ctx.stroke();
        });
      }

      rafId = requestAnimationFrame(render);
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', onResize);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [quality]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
