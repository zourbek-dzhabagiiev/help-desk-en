import { API_BASE } from '@/shared/config/api';
import type { Page, RefreshResponseDto } from './dto';
import { ApiError, errorFromResponse, networkError, sessionExpiredError } from './errors';
import { tokens } from './tokens';
import { transport } from './transport';

/* Сервер может подвиснуть: 30 с на запрос, 2 мин на загрузку файла */
const REQUEST_TIMEOUT = 30e3;
const UPLOAD_TIMEOUT = 120e3;

export type QueryValue = string | number | boolean | null | undefined;
export type Query = Record<string, QueryValue>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  form?: FormData;
  query?: Query;
  auth?: boolean;
}

let onExpired: () => void = () => {};
export function setOnExpired(fn: () => void): void {
  onExpired = fn;
}

/* '/api/v1/…' (так API отдаёт download_url) — от корня сервера, остальное — от API_BASE */
export function buildUrl(path: string, query: Query = {}): URL {
  let url: URL;
  if (path.startsWith('http')) url = new URL(path);
  else if (path.startsWith('/api/')) url = new URL(path, API_BASE);
  else url = new URL(API_BASE + path);
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  return url;
}

let refreshing: Promise<boolean> | null = null;

/* false — сервер отказал, сессии больше нет. Сбой связи или сервера — это ошибка запроса,
   а не конец сессии: токены остаются */
async function doRefresh(refresh: string): Promise<boolean> {
  const url = new URL(API_BASE + '/auth/refresh/');
  const r = await trySend(url, { method: 'POST', body: { refresh }, auth: false });
  if (r.status >= 500 || r.status === 429) throw new ApiError(r.status);
  if (!r.ok) return false;
  const d = (await r.json()) as RefreshResponseDto;
  tokens.set({ access: d.access, refresh: d.refresh || refresh });
  return true;
}

/* Параллельные запросы с истёкшим access ждут одно общее обновление */
function refreshSession(): Promise<boolean> {
  const current = tokens.get();
  if (!current?.refresh) return Promise.resolve(false);
  refreshing ??= doRefresh(current.refresh).finally(() => {
    setTimeout(() => {
      refreshing = null;
    });
  });
  return refreshing;
}

function send(url: URL, opts: RequestOptions): Promise<Response> {
  const { method = 'GET', body, form, auth = true } = opts;
  const headers: Record<string, string> = { Accept: 'application/json' };
  const access = tokens.get()?.access;
  if (auth && access) headers.Authorization = 'Bearer ' + access;

  let payload: BodyInit | undefined;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const limit = form ? UPLOAD_TIMEOUT : REQUEST_TIMEOUT;
  return transport(url, { method, headers, body: payload, signal: AbortSignal.timeout(limit) });
}

async function trySend(url: URL, opts: RequestOptions): Promise<Response> {
  try {
    return await send(url, opts);
  } catch (e) {
    throw networkError(e, opts.method ?? 'GET');
  }
}

/* Ответ сервера или ApiError. Обновляет сессию по refresh и повторяет запрос один раз */
export async function requestRaw(path: string, opts: RequestOptions = {}): Promise<Response> {
  const url = buildUrl(path, opts.query);
  const withAuth = opts.auth ?? true;
  let r = await trySend(url, opts);

  if (r.status === 401 && withAuth && tokens.get()?.refresh && (await refreshSession())) {
    r = await trySend(url, opts);
  }
  if (r.status === 401 && withAuth) {
    tokens.set(null);
    onExpired();
    throw sessionExpiredError();
  }
  if (!r.ok) throw await errorFromResponse(r);
  return r;
}

/* Тип ответа задаёт вызывающий: сервер типизации не гарантирует */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const r = await requestRaw(path, opts);
  if (r.status === 204 || r.status === 205) return null as T;
  const type = r.headers.get('content-type') ?? '';
  return (type.includes('json') ? await r.json() : await r.text()) as T;
}

/* Все страницы списка ({count, next, results}); остальные страницы — параллельно */
export async function fetchAll<T>(path: string, query: Query = {}): Promise<T[]> {
  const first = await request<Page<T> | T[] | null>(path, { query });
  if (Array.isArray(first)) return first;
  if (!first || !Array.isArray(first.results)) return [];
  const per = first.results.length || 1;
  const pages = Math.ceil(first.count / per);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      request<Page<T>>(path, { query: { ...query, page: i + 2 } }),
    ),
  );
  return first.results.concat(...rest.map(p => p.results));
}

/* Файл с авторизацией (скачивание вложений) */
export async function fetchBlob(path: string, query?: Query): Promise<Blob> {
  const r = await requestRaw(path, { query });
  return r.blob();
}
