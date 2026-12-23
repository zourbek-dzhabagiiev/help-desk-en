import { Avatar } from '@/shared/ui';
import type { UserId } from '@/shared/config';
import { loadText, type ExecutorLoad } from '../model/executor-load';

interface ExecutorPickProps {
  rows: readonly ExecutorLoad[];
  /* The current technician can’t be picked again */
  current: UserId | null;
  picked: string;
  onPick: (id: string) => void;
}

export function ExecutorPick({ rows, current, picked, onPick }: ExecutorPickProps) {
  return (
    <fieldset>
      <legend className="flabel">Technician (least busy first)</legend>
      <div className="pick">
        {rows.map(({ user, ...load }) => {
          const id = String(user.id);
          const isCurrent = id === String(current);
          return (
            <label key={id} className="pickc">
              <input
                type="radio"
                name="executor"
                value={id}
                disabled={isCurrent}
                checked={picked === id}
                onChange={() => onPick(id)}
              />
              <b>{user.name}</b>
              <Avatar name={user.name} />
              <small>{isCurrent ? 'Currently assigned' : loadText({ user, ...load })}</small>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
