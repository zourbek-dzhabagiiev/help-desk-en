import type { CSSProperties } from 'react';
import { categoryColorKey, categoryIcon } from '../model/categories';
import type { Category } from '../model/ticket';
import type { CategoryId } from '@/shared/config';
import { Icon, iconNameOr } from '@/shared/ui';

interface CategoryBadgeProps {
  categories: readonly Category[];
  id: CategoryId;
}

/* Section icon on a colored badge: each section has its own --cat-* token, subcategories use the parent’s */
export function CategoryBadge({ categories, id }: CategoryBadgeProps) {
  const style = { '--cc': `var(--cat-${categoryColorKey(categories, id)})` } as CSSProperties;
  return (
    <span className="ci" style={style} aria-hidden="true">
      <Icon name={iconNameOr(categoryIcon(categories, id), 'wrench')} size="s" />
    </span>
  );
}
