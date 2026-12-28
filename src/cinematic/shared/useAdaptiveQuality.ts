import { useEffect, useState } from 'react';
import { ENABLE_ADAPTIVE_QUALITY } from './featureFlags';

export type AdaptiveQualityLevel = 'high' | 'medium' | 'low';

export function useAdaptiveQuality(): AdaptiveQualityLevel {
  const [quality, setQuality] = useState<AdaptiveQualityLevel>(() => {
    if (typeof window === 'undefined' || !ENABLE_ADAPTIVE_QUALITY) return 'high';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'low';
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency ?? 4;
    if (isMobile || cores <= 4) return 'medium';
    return 'high';
  });

  useEffect(() => {
    if (!ENABLE_ADAPTIVE_QUALITY) return;
    const compute = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setQuality('low');
        return;
      }
      const isMobile = window.innerWidth < 768;
      const cores = navigator.hardwareConcurrency ?? 4;
      setQuality(isMobile || cores <= 4 ? 'medium' : 'high');
    };
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  return quality;
}
