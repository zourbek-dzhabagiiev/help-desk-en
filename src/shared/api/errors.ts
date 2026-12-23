import type { ProblemDetails } from './dto';

/* Codes the app checks via `err.code`. The server may send others. */
export const ERROR_CODES = {
  sessionExpired: 'SESSION_EXPIRED',
  timeout: 'TIMEOUT',
  userNotApproved: 'USER_NOT_APPROVED',
  userBlocked: 'USER_BLOCKED',
} as const;

export function messageFor(status: number): string {
  if (status === 0) return 'Can’t reach the server. Check your internet connection and try again.';
  if (status === 403) return 'You don’t have permission to do this.';
  if (status === 404)
    return 'Not found. The record may have been deleted, or the link is out of date.';
  if (status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (status >= 500) return 'The server isn’t responding right now. Try again later.';
  return 'Couldn’t complete the request.';
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: ProblemDetails['errors'];

  constructor(status: number, body: ProblemDetails = {}) {
    super(body.detail || messageFor(status));
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code || '';
    this.errors = body.errors ?? null;
  }

  /* The first error of a field, for the hint next to it */
  field(name: string): string {
    const v = this.errors?.[name];
    if (Array.isArray(v)) return v[0] === undefined ? '' : String(v[0]);
    return v ? String(v) : '';
  }

  /* User-facing text: field errors if any, otherwise detail */
  get text(): string {
    if (this.errors && typeof this.errors === 'object') {
      const parts = Object.values(this.errors).flat().map(String).filter(Boolean);
      if (parts.length) return parts.join(' ');
    }
    return this.message;
  }

  is(code: string): boolean {
    return this.code === code;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

export function isSessionExpired(e: unknown): boolean {
  return isApiError(e) && e.code === ERROR_CODES.sessionExpired;
}

/* Error response → ApiError. A non-JSON body leaves only the status */
export async function errorFromResponse(r: Response): Promise<ApiError> {
  try {
    return new ApiError(r.status, ((await r.json()) as ProblemDetails | null) ?? {});
  } catch {
    return new ApiError(r.status);
  }
}

/* A failed fetch: a timeout differs from a lost connection */
export function networkError(e: unknown, method: string): ApiError {
  if (e instanceof Error && e.name === 'TimeoutError') {
    return new ApiError(0, {
      code: ERROR_CODES.timeout,
      detail:
        method === 'GET'
          ? 'The server is taking too long to respond. Try again.'
          : 'The server is taking too long to respond. Reload the page and check whether your change was saved.',
    });
  }
  return new ApiError(0);
}

export function sessionExpiredError(): ApiError {
  return new ApiError(401, {
    code: ERROR_CODES.sessionExpired,
    detail: 'Your session ended. Sign in again.',
  });
}
