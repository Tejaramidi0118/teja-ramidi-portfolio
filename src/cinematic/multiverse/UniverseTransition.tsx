import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { AdaptiveQualityLevel } from '../shared/useAdaptiveQuality';
import type { UniversePreset } from './presets/universePresets';
import { DefaultEnvironment } from './environments/DefaultEnvironment';
import { DroneEnvironment } from './environments/DroneEnvironment';
import { EchoMindEnvironment } from './environments/EchoMindEnvironment';
import { LifeOSEnvironment } from './environments/LifeOSEnvironment';
import { PhysioGraphEnvironment } from './environments/PhysioGraphEnvironment';
import { StratDeckEnvironment } from './environments/StratDeckEnvironment';
import { TrustCheckEnvironment } from './environments/TrustCheckEnvironment';
import { VisionEnvironment } from './environments/VisionEnvironment';

interface UniverseTransitionProps {
  preset: UniversePreset;
  quality: AdaptiveQualityLevel;
  dimmed: boolean;
}

/**
 * Coordinates the 5-stage universe transition (650–950ms):
 * 1. Contraction (0–140ms)
 * 2. Collapse (140–280ms)
 * 3. Color shift & swap (280–420ms)
 * 4. Expansion (420–620ms)
 * 5. Stabilization (620–760ms)
 * Cancels cleanly on rapid navigation without queuing stale transitions.
 */
export function UniverseTransition({ preset, quality, dimmed }: UniverseTransitionProps) {
  const { scene } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [renderedPreset, setRenderedPreset] = useState<UniversePreset>(preset);

  const transitionStartRef = useRef<number | null>(null);
  const targetFogColor = useRef(new THREE.Color(preset.fogColor));
  const currentFogColor = useRef(new THREE.Color(preset.fogColor));

  useEffect(() => {
    targetFogColor.current.set(preset.fogColor);
    if (preset.id === renderedPreset.id) return;

    transitionStartRef.current = performance.now();
    // Swap environment at the midpoint of the 760ms transition (collapse -> color shift)
    const swapTimer = window.setTimeout(() => {
      setRenderedPreset(preset);
    }, 280);

    return () => {
      window.clearTimeout(swapTimer);
    };
  }, [preset, renderedPreset.id]);

  useFrame((_, delta) => {
    // Smoothly interpolate scene fog
    currentFogColor.current.lerp(targetFogColor.current, Math.min(1, delta * 6));
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentFogColor.current);
    }

    if (!groupRef.current) return;

    if (transitionStartRef.current !== null) {
      const elapsed = performance.now() - transitionStartRef.current;
      const total = 760;
      if (elapsed >= total) {
        transitionStartRef.current = null;
        groupRef.current.scale.setScalar(1);
      } else if (elapsed < 280) {
        // Contraction & collapse
        const t = elapsed / 280;
        const s = 1 - 0.16 * (t * t);
        groupRef.current.scale.setScalar(s);
      } else {
        // Expansion & stabilization
        const t = (elapsed - 280) / (total - 280);
        const eased = 1 - Math.pow(1 - t, 3);
        const s = 0.84 + 0.16 * eased;
        groupRef.current.scale.setScalar(s);
      }
    }
  });

  const renderEnvironment = () => {
    switch (renderedPreset.environmentType) {
      case 'trustcheck':
        return <TrustCheckEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'echomind':
        return <EchoMindEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'stratdeck':
        return <StratDeckEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'physiograph':
        return <PhysioGraphEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'vision':
        return <VisionEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'drone':
        return <DroneEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      case 'lifeos':
        return <LifeOSEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
      default:
        return <DefaultEnvironment preset={renderedPreset} quality={quality} dimmed={dimmed} />;
    }
  };

  return (
    <>
      <fogExp2 attach="fog" args={[renderedPreset.fogColor, 0.08]} />
      <group ref={groupRef}>{renderEnvironment()}</group>
    </>
  );
}
