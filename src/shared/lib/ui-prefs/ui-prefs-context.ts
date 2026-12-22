import { createContext, useContext } from 'react';
import type { Point } from '@/shared/lib/motion/reveal';
import type { Background, DraftValue, Theme, UiPrefs } from './ui-prefs-storage';

export interface UiPrefsValue {
  prefs: UiPrefs;
  /* origin — откуда раскрывается новая тема; без него круг растёт из правого верхнего угла */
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
  if (!value) throw new Error('useUiPrefs вызван вне UiPrefsProvider');
  return value;
}
