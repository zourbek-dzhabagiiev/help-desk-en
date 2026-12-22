import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useMediaQuery } from '@/shared/lib/hooks/use-media-query';
import { isStill } from '@/shared/lib/motion/policy';
import { transitionTheme } from '@/shared/lib/motion/theme-transition';
import type { Point } from '@/shared/lib/motion/reveal';
import { UiPrefsContext, type UiPrefsValue } from '@/shared/lib/ui-prefs/ui-prefs-context';
import {
  paintBackground,
  paintGlass,
  paintMotion,
  paintTheme,
} from '@/shared/lib/ui-prefs/ui-prefs-dom';
import {
  backgroundFromQuery,
  loadPrefs,
  savePrefs,
  type Background,
  type DraftValue,
  type Theme,
  type UiPrefs,
} from '@/shared/lib/ui-prefs/ui-prefs-storage';

const initialPrefs = (): UiPrefs => {
  const prefs = loadPrefs(localStorage);
  return { ...prefs, bg: backgroundFromQuery(location.search, prefs.bg) };
};

export function UiPrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(initialPrefs);
  const phone = useMediaQuery('(max-width: 760px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => savePrefs(localStorage, prefs), [prefs]);
  useEffect(() => paintTheme(prefs.theme), [prefs.theme]);
  useEffect(() => paintMotion(isStill(prefs.motion, reducedMotion)), [prefs.motion, reducedMotion]);
  useEffect(() => paintBackground(prefs.bg), [prefs.bg]);
  useEffect(() => paintGlass(prefs.transparency, phone), [prefs.transparency, phone]);

  const patch = useCallback((change: Partial<UiPrefs>) => setPrefs(p => ({ ...p, ...change })), []);

  /* Тема красится внутри перехода и сразу, а не эффектом: снимок «после» должен быть уже в новой теме */
  const switchTheme = useCallback(
    (theme: Theme, origin?: Point) => {
      if (theme === prefs.theme) return;
      transitionTheme(origin, () => {
        paintTheme(theme);
        flushSync(() => patch({ theme }));
      });
    },
    [prefs.theme, patch],
  );

  const value = useMemo<UiPrefsValue>(
    () => ({
      prefs,
      setTheme: switchTheme,
      toggleTheme: origin => switchTheme(prefs.theme === 'light' ? 'dark' : 'light', origin),
      setBackground: (bg: Background) => patch({ bg }),
      setTransparency: (transparency: number) => patch({ transparency }),
      setMotion: on => patch({ motion: on ? 'on' : 'off' }),
      toggleRail: () => patch({ railOff: !prefs.railOff }),
      setDraft: (key: string, draft: DraftValue) =>
        setPrefs(p => ({ ...p, drafts: { ...p.drafts, [key]: draft } })),
      clearDraft: (key: string) =>
        setPrefs(p => ({
          ...p,
          drafts: Object.fromEntries(Object.entries(p.drafts).filter(([k]) => k !== key)),
        })),
    }),
    [prefs, patch, switchTheme],
  );
  return <UiPrefsContext.Provider value={value}>{children}</UiPrefsContext.Provider>;
}
