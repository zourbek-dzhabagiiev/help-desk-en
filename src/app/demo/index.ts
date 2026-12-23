import { createDemoApi } from './api';

/* A short delay so that “Saving…” states are visible, as with a real server */
const LATENCY_MS = 120;

const api = createDemoApi({ storage: localStorage });

export async function demoFetch(url: URL, init: RequestInit): Promise<Response> {
  await new Promise(resolve => setTimeout(resolve, LATENCY_MS));
  return api(url, init);
}
