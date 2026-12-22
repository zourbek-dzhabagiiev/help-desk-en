import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { dialogErrorText } from '../dialog-error';

describe('текст ошибки диалога', () => {
  it('ошибка API: ошибки полей, иначе описание', () => {
    expect(dialogErrorText(new ApiError(400, { errors: { title: ['Слишком коротко'] } }))).toBe(
      'Слишком коротко',
    );
    expect(dialogErrorText(new ApiError(403))).toBe('Недостаточно прав для этого действия.');
  });
  it('истёкшая сессия: показывать нечего', () => {
    expect(dialogErrorText(new ApiError(401, { code: 'SESSION_EXPIRED' }))).toBeNull();
  });
  it('обычное исключение и посторонние значения', () => {
    expect(dialogErrorText(new Error('Файл слишком большой'))).toBe('Файл слишком большой');
    expect(dialogErrorText('x')).toBe('Не удалось сохранить. Попробуйте ещё раз.');
  });
});
