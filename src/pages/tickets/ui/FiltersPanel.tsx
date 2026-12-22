import { useState } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { useMediaQuery } from '@/shared/lib/hooks/use-media-query';
import { filterFieldSpecs, type FilterFieldsInput } from '../model/filter-fields';
import { FilterSelect } from './FilterSelect';
import { activeFilterCount } from '../model/query';

interface FiltersPanelProps extends FilterFieldsInput {
  onChange: (name: string, value: string) => void;
  filtered: boolean;
  onReset: () => void;
}

/* На телефоне фильтры свёрнуты в одну строку, чтобы заявки были видны сразу */
export function FiltersPanel({ filtered, onReset, onChange, ...fields }: FiltersPanelProps) {
  const narrow = useMediaQuery('(max-width: 760px)');
  const [userOpen, setUserOpen] = useState(false);
  const count = activeFilterCount(fields.query);

  return (
    <details
      className="filt-box"
      open={!narrow || userOpen || filtered}
      onToggle={e => narrow && setUserOpen(e.currentTarget.open)}
    >
      <summary className="filt-sum">
        <Icon name="filter" size="s" />
        Фильтры и порядок
        {count > 0 && (
          <>
            {' '}
            <span className="n">{count}</span>
          </>
        )}
        <Icon name="chevron-down" size="s" className="chev" />
      </summary>
      <form className="filt-row" onSubmit={e => e.preventDefault()}>
        {filterFieldSpecs(fields).map(spec => (
          <FilterSelect key={spec.name} {...spec} onChange={onChange} />
        ))}
        {filtered && (
          <button type="button" className="btn ghost" onClick={onReset}>
            <Icon name="x" />
            Сбросить
          </button>
        )}
      </form>
    </details>
  );
}
