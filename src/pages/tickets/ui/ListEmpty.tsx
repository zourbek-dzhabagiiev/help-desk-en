import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui';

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
      <h2>Nothing found</h2>
      <p>
        {filtered
          ? 'No tickets match. Reset the filters or try another search.'
          : `The “${viewLabel}” view is empty right now.`}
      </p>
      {filtered ? (
        <button type="button" className="btn" onClick={onReset}>
          Reset filters
        </button>
      ) : (
        canCreate && (
          <Link className="btn pri" to="/new">
            <Icon name="plus" />
            New ticket
          </Link>
        )
      )}
    </div>
  );
}
