import { useCallback, useState } from 'react';
import { COMPANION_STORAGE_KEY } from '../companionConfig';

export interface CompanionPosition {
  x: number;
  y: number;
}

export interface CompanionPreferences {
  hidden: boolean;
  speechDisabled: boolean;
  position: CompanionPosition | null;
}

const DEFAULT_PREFS: CompanionPreferences = {
  hidden: false,
  speechDisabled: false,
  position: null,
};

function loadPreferences(): CompanionPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(COMPANION_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<CompanionPreferences>;
    return {
      hidden: Boolean(parsed.hidden),
      speechDisabled: Boolean(parsed.speechDisabled),
      position:
        parsed.position &&
        typeof parsed.position.x === 'number' &&
        typeof parsed.position.y === 'number'
          ? parsed.position
          : null,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePreferences(prefs: CompanionPreferences) {
  try {
    localStorage.setItem(COMPANION_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function useCompanionPreferences() {
  const [prefs, setPrefs] = useState<CompanionPreferences>(() => loadPreferences());

  const updatePrefs = useCallback(
    (updater: (prev: CompanionPreferences) => CompanionPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev);
        savePreferences(next);
        return next;
      });
    },
    [],
  );

  const setHidden = useCallback(
    (hidden: boolean) => updatePrefs((p) => ({ ...p, hidden })),
    [updatePrefs],
  );

  const setSpeechDisabled = useCallback(
    (speechDisabled: boolean) => updatePrefs((p) => ({ ...p, speechDisabled })),
    [updatePrefs],
  );

  const setPosition = useCallback(
    (position: CompanionPosition | null) => updatePrefs((p) => ({ ...p, position })),
    [updatePrefs],
  );

  return {
    prefs,
    setHidden,
    setSpeechDisabled,
    setPosition,
  };
}
