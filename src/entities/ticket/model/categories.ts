import { BUILDINGS } from '@/shared/config/campus';
import type { Category, Location } from './ticket';
import type { CategoryId } from '@/shared/config/ids';

export const OTHER_CATEGORY_ID: CategoryId = -1;

/* Справочник может не знать категорию: «Другое» для -1/пусто, иначе заглушка */
export function findCategory(
  categories: readonly Category[],
  id: CategoryId | null | undefined,
): Category {
  const found = categories.find(c => c.id === id);
  if (found) return found;
  if (id === OTHER_CATEGORY_ID || id === null || id === undefined) {
    return {
      id: OTHER_CATEGORY_ID,
      name: 'Другое',
      parent: null,
      active: true,
      icon: 'ellipsis',
      virtual: true,
    };
  }
  return { id, name: 'Категория', parent: null, active: true };
}

export function rootCategory(categories: readonly Category[], id: CategoryId | null | undefined) {
  const c = findCategory(categories, id);
  return c.parent ? findCategory(categories, c.parent) : c;
}

export const categoryIcon = (categories: readonly Category[], id: CategoryId): string =>
  rootCategory(categories, id).icon || 'wrench';

/* цвет категории: у каждого раздела свой токен --cat-*; подкатегории наследуют цвет родителя */
const CATEGORY_COLORS = [
  'plumbing',
  'electricity',
  'furniture',
  'cleaning',
  'it',
  'hvac',
  'doors',
] as const;

export function categoryColorKey(categories: readonly Category[], id: CategoryId): string {
  const c = rootCategory(categories, id);
  if (c.id === OTHER_CATEGORY_ID) return 'other';
  if (c.slug && (CATEGORY_COLORS as readonly string[]).includes(c.slug)) return c.slug;
  return CATEGORY_COLORS[Math.abs(c.id) % CATEGORY_COLORS.length] ?? 'other';
}

export const categoryStyle = (categories: readonly Category[], id: CategoryId): string =>
  `--cc:var(--cat-${categoryColorKey(categories, id)})`;

export const locationLabel = (l: Location | undefined): string =>
  l ? `${BUILDINGS[l.building]}, ${l.floor} этаж` : '';
