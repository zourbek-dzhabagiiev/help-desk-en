import { createDemoApi } from './api';

/* Небольшая задержка, чтобы были видны состояния «Сохраняем…», как с настоящим сервером */
const LATENCY_MS = 120;

const api = createDemoApi({ storage: localStorage });

export async function demoFetch(url: URL, init: RequestInit): Promise<Response> {
  await new Promise(resolve => setTimeout(resolve, LATENCY_MS));
  return api(url, init);
}
