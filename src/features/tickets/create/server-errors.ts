import { isApiError } from '@/shared/api/errors';
import type { FieldName, FormErrors } from './validate';

/* Поля сервера → поля формы */
const SERVER_FIELDS: Record<string, FieldName> = {
  title: 'title',
  description: 'description',
  location: 'location',
  location_detail: 'detail',
  category: 'category',
};

export interface SubmitFailure {
  fields: FormErrors;
  /* Ошибка не про поле: показываем её над кнопкой отправки */
  message: string;
}

export function submitFailure(error: unknown): SubmitFailure {
  const fields: FormErrors = {};
  if (isApiError(error)) {
    for (const [server, field] of Object.entries(SERVER_FIELDS)) {
      const text = error.field(server);
      if (text) fields[field] = text;
    }
    if (Object.keys(fields).length) return { fields, message: '' };
    return { fields, message: error.text };
  }
  return { fields, message: 'Не удалось отправить заявку. Попробуйте ещё раз.' };
}
