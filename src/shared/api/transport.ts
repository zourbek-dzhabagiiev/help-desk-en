import { IS_DEMO } from '@/shared/config/api';

type DemoServer = (url: URL, init: RequestInit) => Promise<Response>;

let loadDemoServer: (() => Promise<DemoServer>) | null = null;

/* Демо-сервер живёт в слое app, поэтому клиент получает его отсюда, а не импортирует сам */
export function setDemoServer(load: () => Promise<DemoServer>): void {
  loadDemoServer = load;
}

export async function transport(url: URL | string, init: RequestInit): Promise<Response> {
  if (!IS_DEMO) return fetch(url, init);
  if (!loadDemoServer) throw new Error('Демо-сервер не подключён');
  const demoFetch = await loadDemoServer();
  return demoFetch(new URL(url), init);
}
