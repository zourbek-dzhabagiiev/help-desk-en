import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { UiPrefsContext, type UiPrefsValue } from './ui-prefs-context';
import { paintBackground, paintGlass, paintMotion, paintTheme } from './ui-prefs-dom';
import {
  backgroundFromQuery,
  loadPrefs,
  savePrefs,
  type Background,
  type DraftValue,
  type Theme,
  type UiPrefs,
} from './ui-prefs-storage';

const initialPrefs = (): UiPrefs => {
  const prefs = loadPrefs(localStorage);
  return { ...prefs, bg: backgroundFromQuery(location.search, prefs.bg) };
};

export function UiPrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(initialPrefs);
  /* Значение ползунка во время перетаскивания: в хранилище не пишем, пока не отпустили */
  const [livePreview, setLivePreview] = useState<number | null>(null);
  const phone = useMediaQuery('(max-width: 760px)');

  useEffect(() => savePrefs(localStorage, prefs), [prefs]);
  useEffect(() => paintTheme(prefs.theme), [prefs.theme]);
  useEffect(() => paintMotion(prefs.motion), [prefs.motion]);
  useEffect(() => paintBackground(prefs.bg), [prefs.bg]);
  useEffect(
    () => paintGlass(livePreview ?? prefs.transparency, phone),
    [livePreview, prefs.transparency, phone],
  );

  const patch = useCallback((change: Partial<UiPrefs>) => setPrefs(p => ({ ...p, ...change })), []);

  const value = useMemo<UiPrefsValue>(
    () => ({
      prefs,
      setTheme: (theme: Theme) => patch({ theme }),
      toggleTheme: () => patch({ theme: prefs.theme === 'light' ? 'dark' : 'light' }),
      setBackground: (bg: Background) => patch({ bg }),
      previewTransparency: setLivePreview,
      commitTransparency: (transparency: number) => {
        setLivePreview(null);
        patch({ transparency });
      },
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
    [prefs, patch],
  );
  return <UiPrefsContext.Provider value={value}>{children}</UiPrefsContext.Provider>;
}
