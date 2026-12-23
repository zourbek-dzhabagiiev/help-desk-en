import { createContext, useContext } from 'react';
import type { Point } from '@/shared/lib/motion';
import type { Background, DraftValue, Theme, UiPrefs } from './ui-prefs-storage';

export interface UiPrefsValue {
  prefs: UiPrefs;
  /* origin is where the new theme unfolds from; without it the circle grows from the top right corner */
  setTheme: (theme: Theme, origin?: Point) => void;
  toggleTheme: (origin?: Point) => void;
  setBackground: (bg: Background) => void;
  setTransparency: (value: number) => void;
  setMotion: (on: boolean) => void;
  toggleRail: () => void;
  setDraft: (key: string, value: DraftValue) => void;
  clearDraft: (key: string) => void;
}

export const UiPrefsContext = createContext<UiPrefsValue | null>(null);

export function useUiPrefs(): UiPrefsValue {
  const value = useContext(UiPrefsContext);
  if (!value) throw new Error('useUiPrefs called outside UiPrefsProvider');
  return value;
}
