import { useEffect, useRef, useState } from 'react';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';

const SAVE_DELAY_MS = 300;

/* Текст комментария и его черновик в ui-prefs. Пишем с небольшой задержкой, чтобы не сохранять
   настройки на каждую букву, а при уходе с экрана досохраняем остаток. */
export function useCommentDraft(key: string) {
  const { prefs, setDraft, clearDraft } = useUiPrefs();
  const stored = prefs.drafts[key];
  const [text, setText] = useState(typeof stored === 'string' ? stored : '');

  /* setDraft пересоздаётся при любом изменении настроек, поэтому читаем его через ref */
  const save = useRef({ setDraft, clearDraft });
  const latest = useRef(text);
  const dirty = useRef(false);
  useEffect(() => {
    save.current = { setDraft, clearDraft };
  });

  const flush = () => {
    if (!dirty.current) return;
    dirty.current = false;
    if (latest.current) save.current.setDraft(key, latest.current);
    else save.current.clearDraft(key);
  };

  useEffect(() => {
    latest.current = text;
    dirty.current = true;
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  useEffect(() => flush, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { text, setText, clear: () => setText('') };
}
