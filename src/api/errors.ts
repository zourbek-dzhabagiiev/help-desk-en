import type { ProblemDetails } from './dto';

/* Коды, которые приложение проверяет по `err.code`. Сервер может прислать и другие. */
export const ERROR_CODES = {
  sessionExpired: 'SESSION_EXPIRED',
  timeout: 'TIMEOUT',
  userNotApproved: 'USER_NOT_APPROVED',
  userBlocked: 'USER_BLOCKED',
} as const;

export function messageFor(status: number): string {
  if (status === 0) return 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.';
  if (status === 403) return 'Недостаточно прав для этого действия.';
  if (status === 404) return 'Не нашли — возможно, запись удалена или ссылка устарела.';
  if (status === 429) return 'Слишком много попыток. Подождите минуту и попробуйте снова.';
  if (status >= 500) return 'Сервер сейчас не отвечает. Попробуйте чуть позже.';
  return 'Не удалось выполнить запрос.';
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

  /* Первая ошибка поля — для подсказки рядом с полем */
  field(name: string): string {
    const v = this.errors?.[name];
    if (Array.isArray(v)) return v[0] === undefined ? '' : String(v[0]);
    return v ? String(v) : '';
  }

  /* Текст для пользователя: ошибки полей, если есть, иначе detail */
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

/* Ответ сервера с ошибкой → ApiError. Тело не JSON — только по статусу */
export async function errorFromResponse(r: Response): Promise<ApiError> {
  try {
    return new ApiError(r.status, ((await r.json()) as ProblemDetails | null) ?? {});
  } catch {
    return new ApiError(r.status);
  }
}

/* Сбой fetch: таймаут отличаем от обрыва связи */
export function networkError(e: unknown, method: string): ApiError {
  if (e instanceof Error && e.name === 'TimeoutError') {
    return new ApiError(0, {
      code: ERROR_CODES.timeout,
      detail:
        method === 'GET'
          ? 'Сервер долго не отвечает. Попробуйте ещё раз.'
          : 'Сервер долго не отвечает. Обновите страницу и проверьте, сохранилось ли действие.',
    });
  }
  return new ApiError(0);
}

export function sessionExpiredError(): ApiError {
  return new ApiError(401, {
    code: ERROR_CODES.sessionExpired,
    detail: 'Сессия завершилась. Войдите снова.',
  });
}
