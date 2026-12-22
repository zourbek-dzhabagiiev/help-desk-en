import type { KeyValueStore } from '@/shared/config/api/base-url';
import type { Db } from './db';
import { seedDb } from './seed/build';

export const DEMO_KEY = 'desk.demo';
const VERSION = 1;
/* Сроки заявок отсчитываются от момента создания данных: старше суток — пересоздаём */
const LIFETIME_MS = 864e5;

interface Saved {
  version: number;
  seededAt: number;
  db: Db;
}

function readSaved(storage: KeyValueStore, now: number): Saved | null {
  try {
    const saved = JSON.parse(storage.getItem(DEMO_KEY) ?? 'null') as Saved | null;
    if (saved?.version !== VERSION || !Array.isArray(saved.db?.tickets)) return null;
    return now - saved.seededAt < LIFETIME_MS ? saved : null;
  } catch {
    return null;
  }
}

export function openStore(storage: KeyValueStore, now: () => number) {
  let state: Saved | null = null;
  const save = () => {
    try {
      storage.setItem(DEMO_KEY, JSON.stringify(state));
    } catch {
      /* хранилище недоступно или переполнено: данные живут до перезагрузки */
    }
  };
  return {
    db(): Db {
      if (!state) {
        state = readSaved(storage, now());
        if (!state) {
          state = { version: VERSION, seededAt: now(), db: seedDb(now()) };
          save();
        }
      }
      return state.db;
    },
    save,
  };
}
