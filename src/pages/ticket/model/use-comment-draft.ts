import { useEffect, useRef, useState } from 'react';
import { useUiPrefs } from '@/shared/lib/ui-prefs';

const SAVE_DELAY_MS = 300;

/* The comment text and its draft in ui-prefs. Written with a short delay, so settings are not saved
   on every keystroke, and the rest is saved when leaving the screen. */
export function useCommentDraft(key: string) {
  const { prefs, setDraft, clearDraft } = useUiPrefs();
  const stored = prefs.drafts[key];
  const [text, setText] = useState(typeof stored === 'string' ? stored : '');

  /* setDraft is recreated on any settings change, so we read it through a ref */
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
