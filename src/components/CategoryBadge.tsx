import type { CSSProperties } from 'react';
import { categoryColorKey, categoryIcon } from '@/domain/categories';
import type { Category, CategoryId } from '@/domain/types';
import { Icon } from './Icon';
import { iconNameOr } from './icon-names';

interface CategoryBadgeProps {
  categories: readonly Category[];
  id: CategoryId;
}

/* Значок раздела в цветной плашке: у каждого раздела свой токен --cat-*, подкатегории берут цвет родителя */
export function CategoryBadge({ categories, id }: CategoryBadgeProps) {
  const style = { '--cc': `var(--cat-${categoryColorKey(categories, id)})` } as CSSProperties;
  return (
    <span className="ci" style={style} aria-hidden="true">
      <Icon name={iconNameOr(categoryIcon(categories, id), 'wrench')} size="s" />
    </span>
  );
}
