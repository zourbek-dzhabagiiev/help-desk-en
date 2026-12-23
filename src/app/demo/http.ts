import type { Db, DbUser } from './db';

export interface Ctx {
  db: Db;
  now: number;
  /* for public endpoints this is a guest with no permissions */
  me: DbUser;
  params: Record<string, string>;
  query: URLSearchParams;
  body: Record<string, unknown>;
  form: FormData | null;
  files: Map<number, Blob>;
}

export type Handler = (ctx: Ctx) => Response;

export class Refusal extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
    readonly extra: { code?: string; errors?: Record<string, string[]> } = {},
  ) {
    super(detail);
  }
}

export function refuse(status: number, detail: string, extra?: Refusal['extra']): never {
  throw new Refusal(status, detail, extra);
}

export const invalid = (field: string, message: string): never =>
  refuse(400, message, { errors: { [field]: [message] } });

export const ok = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const noContent = (): Response => new Response(null, { status: 204 });

export const text = (ctx: Ctx, name: string): string => String(ctx.body[name] ?? '').trim();

export function required(ctx: Ctx, name: string, message: string): string {
  return text(ctx, name) || invalid(name, message);
}
