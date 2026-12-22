import { Avatar } from '@/shared/ui/Avatar';
import type { UserId } from '@/shared/config/ids';
import { loadText, type ExecutorLoad } from '../model/executor-load';

interface ExecutorPickProps {
  rows: readonly ExecutorLoad[];
  /* Нынешний исполнитель: выбрать его же нельзя */
  current: UserId | null;
  picked: string;
  onPick: (id: string) => void;
}

export function ExecutorPick({ rows, current, picked, onPick }: ExecutorPickProps) {
  return (
    <fieldset>
      <legend className="flabel">Исполнитель — первым самый свободный</legend>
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
              <small>{isCurrent ? 'Назначен сейчас' : loadText({ user, ...load })}</small>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
