import type { CSSProperties } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { iconNameOr } from '@/shared/ui/icon-names';
import { categoryColorKey } from '@/entities/ticket/model/categories';
import type { Category } from '@/entities/ticket/model/ticket';
import type { NewDraft } from '../model/draft';
import { chooseRoot, rootCategories, selectedRoot, subCategories } from '../model/place';

interface CategoryStepProps {
  draft: NewDraft;
  categories: readonly Category[];
  error: string | undefined;
  onChange: (patch: Partial<NewDraft>) => void;
}

/* Радиокнопки одной группы: ошибка отмечается на первой, чтобы фокус и читалка попали на неё */
const colorOf = (categories: readonly Category[], id: number) =>
  ({ '--cc': `var(--cat-${categoryColorKey(categories, id)})` }) as CSSProperties;

const invalid = (error: string | undefined, index: number) =>
  error && index === 0 ? true : undefined;

interface SubCategoriesProps {
  categories: readonly Category[];
  root: number;
  subs: readonly Category[];
  current: number | null;
  error: string | undefined;
  onPick: (id: number) => void;
}

function SubCategories({ categories, root, subs, current, error, onPick }: SubCategoriesProps) {
  return (
    <div className="field">
      <span className="flabel" id="sub-label">
        Точнее
      </span>
      <div
        className="chips"
        role="radiogroup"
        aria-labelledby="sub-label"
        data-field="category"
        style={colorOf(categories, root)}
      >
        {subs.map((c, i) => (
          <label key={c.id} className="chip">
            <input
              type="radio"
              name="cat"
              value={c.id}
              checked={c.id === current}
              aria-invalid={invalid(error, i)}
              onChange={() => onPick(c.id)}
            />
            {c.name}
          </label>
        ))}
      </div>
    </div>
  );
}

export function CategoryStep({ draft, categories, error, onChange }: CategoryStepProps) {
  const root = selectedRoot(draft, categories);
  const roots = rootCategories(categories);
  const subs = root === null ? [] : subCategories(categories, root);
  const needsSub = root !== null && subs.length > 0;

  return (
    <>
      <div className="tiles" role="radiogroup" aria-label="Что случилось" data-field="category">
        {roots.map((r, i) => (
          <label key={r.id} className="tile" style={colorOf(categories, r.id)}>
            <input
              type="radio"
              name="root"
              value={r.id}
              checked={r.id === root}
              aria-invalid={needsSub ? undefined : invalid(error, i)}
              onChange={() => onChange(chooseRoot(categories, r.id))}
            />
            <Icon name={iconNameOr(r.icon, 'wrench')} />
            {r.name}
          </label>
        ))}
      </div>
      {needsSub && (
        <SubCategories
          categories={categories}
          root={root}
          subs={subs}
          current={draft.cat}
          error={error}
          onPick={cat => onChange({ cat })}
        />
      )}
      {error ? <p className="err">{error}</p> : null}
    </>
  );
}
