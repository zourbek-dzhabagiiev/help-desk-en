import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';

interface ListEmptyProps {
  filtered: boolean;
  viewLabel: string;
  canCreate: boolean;
  onReset: () => void;
}

export function ListEmpty({ filtered, viewLabel, canCreate, onReset }: ListEmptyProps) {
  return (
    <div className="state">
      <Icon name="search" size="l" />
      <h2>Ничего не нашлось</h2>
      <p>
        {filtered
          ? 'По этим условиям заявок нет. Сбросьте фильтры или поищите иначе.'
          : `В подборке «${viewLabel}» сейчас пусто.`}
      </p>
      {filtered ? (
        <button type="button" className="btn" onClick={onReset}>
          Сбросить фильтры
        </button>
      ) : (
        canCreate && (
          <Link className="btn pri" to="/new">
            <Icon name="plus" />
            Новая заявка
          </Link>
        )
      )}
    </div>
  );
}
