import { IS_DEMO } from '@/shared/config/api';

type DemoServer = (url: URL, init: RequestInit) => Promise<Response>;

let loadDemoServer: (() => Promise<DemoServer>) | null = null;

/* The demo server lives in the app layer, so the client gets it from here instead of importing it */
export function setDemoServer(load: () => Promise<DemoServer>): void {
  loadDemoServer = load;
}

export async function transport(url: URL | string, init: RequestInit): Promise<Response> {
  if (!IS_DEMO) return fetch(url, init);
  if (!loadDemoServer) throw new Error('Demo server is not connected');
  const demoFetch = await loadDemoServer();
  return demoFetch(new URL(url), init);
}
