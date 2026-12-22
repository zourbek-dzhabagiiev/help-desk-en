import { IS_DEMO } from '@/shared/config/api';

/* Демо-сервер грузится отдельным чанком и только в демо-режиме */
export async function transport(url: URL | string, init: RequestInit): Promise<Response> {
  if (!IS_DEMO) return fetch(url, init);
  const { demoFetch } = await import('@/demo');
  return demoFetch(new URL(url), init);
}
