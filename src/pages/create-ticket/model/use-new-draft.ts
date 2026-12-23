import { useEffect, useRef, useState } from 'react';
import type { Location } from '@/entities/ticket';
import { useUiPrefs } from '@/shared/lib/ui-prefs';
import { DRAFT_KEY, isEmptyDraft, parseDraft, type NewDraft } from './draft';
import { withRoom } from './place';
import { applyPrefill } from './prefill';

const SAVE_DELAY_MS = 300;

/* The new ticket form and its draft in ui-prefs. Edits accumulate in state and are written
   with a delay, and are saved when leaving the screen. A room from the URL or the map
   is filled in on open and on every `?loc=` change, and goes into the draft too. */
export function useNewDraft(locations: readonly Location[], prefillRoom: number | null) {
  const { prefs, setDraft, clearDraft } = useUiPrefs();
  const [draft, setLocal] = useState(() =>
    withRoom(parseDraft(prefs.drafts[DRAFT_KEY]), locations, prefillRoom),
  );

  /* setDraft is recreated on any settings change, so we read it through a ref */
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

  /* The ticket is submitted: the draft is no longer needed and there is nothing to save */
  const discard = () => {
    dirty.current = false;
    save.current.clearDraft(DRAFT_KEY);
  };

  return { draft, patch, discard };
}
