import { createContext, useContext } from 'react';
import type { Background, DraftValue, Theme, UiPrefs } from './ui-prefs-storage';

export interface UiPrefsValue {
  prefs: UiPrefs;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setBackground: (bg: Background) => void;
  /* Применяется сразу при перетаскивании, а в хранилище пишется отдельно — по окончании */
  previewTransparency: (value: number) => void;
  commitTransparency: (value: number) => void;
  setMotion: (on: boolean) => void;
  toggleRail: () => void;
  setDraft: (key: string, value: DraftValue) => void;
  clearDraft: (key: string) => void;
}

export const UiPrefsContext = createContext<UiPrefsValue | null>(null);

export function useUiPrefs(): UiPrefsValue {
  const value = useContext(UiPrefsContext);
  if (!value) throw new Error('useUiPrefs вызван вне UiPrefsProvider');
  return value;
}
