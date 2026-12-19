import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';

const DELAY_MS = 250;

interface UsersSearchProps {
  /* Что сейчас в адресе */
  value: string;
  onSearch: (text: string) => void;
}

/* Адрес обновляется после паузы в наборе, чтобы не засорять историю на каждую букву */
export function UsersSearch({ value, onSearch }: UsersSearchProps) {
  const [text, setText] = useState(value);

  useEffect(() => {
    const next = text.trim();
    if (next === value) return;
    const timer = setTimeout(() => onSearch(next), DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, value, onSearch]);

  return (
    <form
      className="search"
      role="search"
      style={{ marginLeft: 'auto' }}
      onSubmit={e => {
        e.preventDefault();
        onSearch(text.trim());
      }}
    >
      <label className="sr-only" htmlFor="uq">
        Найти по имени или почте
      </label>
      <Icon name="search" size="s" />
      <input
        id="uq"
        type="search"
        placeholder="Имя или почта"
        autoComplete="off"
        value={text}
        onChange={e => setText(e.target.value)}
      />
    </form>
  );
}
