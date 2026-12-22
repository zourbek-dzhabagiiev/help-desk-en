import { useEffect, useRef, useState } from 'react';
import type { Location } from '@/entities/ticket/model/ticket';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';
import { DRAFT_KEY, isEmptyDraft, parseDraft, type NewDraft } from './draft';
import { withRoom } from './place';
import { applyPrefill } from './prefill';

const SAVE_DELAY_MS = 300;

/* Форма создания заявки и её черновик в ui-prefs. Правки копятся в состоянии и пишутся
   с задержкой, а при уходе с экрана досохраняются. Помещение из адреса или с карты
   подставляется при открытии и при каждой смене `?loc=`, и тоже попадает в черновик. */
export function useNewDraft(locations: readonly Location[], prefillRoom: number | null) {
  const { prefs, setDraft, clearDraft } = useUiPrefs();
  const [draft, setLocal] = useState(() =>
    withRoom(parseDraft(prefs.drafts[DRAFT_KEY]), locations, prefillRoom),
  );

  /* setDraft пересоздаётся при любом изменении настроек, поэтому читаем его через ref */
  const save = useRef({ setDraft, clearDraft });
  const latest = useRef(draft);
  const dirty = useRef(prefillRoom !== null);
  const appliedRoom = useRef(prefillRoom);
  useEffect(() => {
    save.current = { setDraft, clearDraft };
  });

  const flush = () => {
    if (!dirty.current) return;
    dirty.current = false;
    if (isEmptyDraft(latest.current)) save.current.clearDraft(DRAFT_KEY);
    else save.current.setDraft(DRAFT_KEY, { ...latest.current });
  };

  useEffect(() => {
    latest.current = draft;
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft]);
  useEffect(() => flush, []);

  useEffect(() => {
    const next = applyPrefill(latest.current, locations, appliedRoom.current, prefillRoom);
    appliedRoom.current = next.applied;
    if (next.draft === latest.current) return;
    dirty.current = true;
    setLocal(next.draft);
  }, [prefillRoom, locations]);

  const patch = (change: Partial<NewDraft>) => {
    dirty.current = true;
    setLocal(d => ({ ...d, ...change }));
  };

  /* Заявка отправлена: черновик больше не нужен, и досохранять нечего */
  const discard = () => {
    dirty.current = false;
    save.current.clearDraft(DRAFT_KEY);
  };

  return { draft, patch, discard };
}
