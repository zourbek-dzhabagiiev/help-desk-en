import { plural } from '@/shared/lib/format/format';
import type { NewDraft } from './draft';

export const MIN_TITLE = 5;

export interface FormInput {
  category: number | null;
  /* Выбран раздел, но не подкатегория */
  rootChosen: boolean;
  title: string;
  /* Название категории: тема по умолчанию, если заявитель её не ввёл */
  categoryName: string;
  description: string;
  location: number | null;
}

export type FieldName = 'category' | 'location' | 'detail' | 'title' | 'description';
export type FormErrors = Partial<Record<FieldName, string>>;

/* Порядок полей на экране: фокус уходит на первое с ошибкой */
export const FIELD_ORDER: readonly FieldName[] = [
  'category',
  'location',
  'detail',
  'title',
  'description',
];

export const resolveTitle = (typed: string, categoryName: string): string =>
  typed.trim() || categoryName;

/* Все ошибки сразу, чтобы заявитель исправил форму за один раз */
export function validate(input: FormInput): FormErrors {
  const errors: FormErrors = {};
  const typed = input.title.trim();
  const title = resolveTitle(typed, input.categoryName);

  if (input.category === null) {
    errors.category = input.rootChosen
      ? 'Уточните, что именно случилось'
      : 'Выберите, что случилось';
  }
  if (input.location === null) {
    errors.location = 'Выберите помещение — иначе исполнитель не найдёт место';
  }
  /* Пустая тема берётся из категории, поэтому без категории пустую тему не проверяем */
  if ((input.category !== null || typed) && title.length < MIN_TITLE) {
    errors.title = `Тема — не короче ${MIN_TITLE} символов`;
  }
  if (!input.description.trim()) {
    errors.description = 'Опишите проблему — исполнителю нужно понять, что случилось';
  }
  return errors;
}

export const firstInvalid = (errors: FormErrors): FieldName | null =>
  FIELD_ORDER.find(f => errors[f]) ?? null;

export function invalidSummary(errors: FormErrors): string {
  const n = Object.keys(errors).length;
  return `Проверьте форму: ${n} ${plural(n, 'поле', 'поля', 'полей')} с ошибкой`;
}

const FIELD_OF_KEY: Partial<Record<keyof NewDraft, FieldName>> = {
  root: 'category',
  cat: 'category',
  b: 'location',
  f: 'location',
  loc: 'location',
  detail: 'detail',
  title: 'title',
  desc: 'description',
};

/* Поля формы, которых коснулась правка: их ошибки после правки больше не актуальны */
export const touchedFields = (patch: Partial<NewDraft>): FieldName[] => [
  ...new Set((Object.keys(patch) as (keyof NewDraft)[]).flatMap(k => FIELD_OF_KEY[k] ?? [])),
];
