import type { Location } from '@/entities/ticket/model/ticket';
import type { NewDraft } from './draft';
import { withRoom } from './place';

export interface PrefillResult {
  draft: NewDraft;
  /* Помещение из адреса, которое форма уже учла */
  applied: number | null;
}

/* Форма живёт между переходами `/new?loc=1` → `/new?loc=2` без перезагрузки, поэтому новое
   помещение подставляется при каждой смене адреса. Повторный вызов с тем же помещением
   ничего не меняет — иначе правки пользователя перетирались бы при каждой отрисовке. */
export function applyPrefill(
  draft: NewDraft,
  locations: readonly Location[],
  applied: number | null,
  incoming: number | null,
): PrefillResult {
  if (incoming === null || incoming === applied) return { draft, applied };
  return { draft: withRoom(draft, locations, incoming), applied: incoming };
}
