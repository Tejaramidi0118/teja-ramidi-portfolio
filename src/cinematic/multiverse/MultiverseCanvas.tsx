import { Canvas } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAdaptiveQuality } from '../shared/useAdaptiveQuality';
import { usePageVisibility } from '../shared/usePageVisibility';
import { getUniversePreset } from './presets/universePresets';
import { UniverseTransition } from './UniverseTransition';

interface MultiverseCanvasProps {
  activeProjectId?: string | null;
  dimmed?: boolean;
}

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

export function MultiverseCanvas({
  activeProjectId,
  dimmed = false,
}: MultiverseCanvasProps) {
  const reducedMotion = useReducedMotion();
  const quality = useAdaptiveQuality();
  const isVisible = usePageVisibility();
  const [webglSupported, setWebglSupported] = useState(false);

  useEffect(() => {
    setWebglSupported(checkWebGL());
  }, []);

  const preset = getUniversePreset(activeProjectId);
  const dpr: [number, number] =
    quality === 'high' ? [1, 1.5] : quality === 'medium' ? [1, 1.25] : [0.85, 1];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500"
      style={{ opacity: dimmed ? 0.38 : 1 }}
      data-universe-id={preset.id}
    >
      {/* Atmospheric scoped radial glow */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: preset.bgRadialGlow }}
      />

      {webglSupported && !reducedMotion && (
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0, 6.2], fov: 46 }}
          frameloop={isVisible ? 'always' : 'never'}
          gl={{
            antialias: quality !== 'low',
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <UniverseTransition preset={preset} quality={quality} dimmed={dimmed} />
        </Canvas>
      )}
    </div>
  );
}

export default MultiverseCanvas;
