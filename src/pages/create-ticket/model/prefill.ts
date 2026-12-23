import type { Location } from '@/entities/ticket';
import type { NewDraft } from './draft';
import { withRoom } from './place';

export interface PrefillResult {
  draft: NewDraft;
  /* The room from the URL that the form has already applied */
  applied: number | null;
}

/* The form survives `/new?loc=1` → `/new?loc=2` navigation without a reload, so a new
   room is filled in on every URL change. A repeated call with the same room
   changes nothing, otherwise the user’s edits would be overwritten on every render. */
export function applyPrefill(
  draft: NewDraft,
  locations: readonly Location[],
  applied: number | null,
  incoming: number | null,
): PrefillResult {
  if (incoming === null || incoming === applied) return { draft, applied };
  return { draft: withRoom(draft, locations, incoming), applied: incoming };
}
