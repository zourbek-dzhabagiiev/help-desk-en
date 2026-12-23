import { useEffect, useState } from 'react';
import { Icon } from '@/shared/ui';

const DELAY_MS = 250;

interface UsersSearchProps {
  /* What is in the URL now */
  value: string;
  onSearch: (text: string) => void;
}

/* The URL updates after a pause in typing, so history isn’t filled with every keystroke */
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
      className="search ml-auto"
      role="search"

      onSubmit={e => {
        e.preventDefault();
        onSearch(text.trim());
      }}
    >
      <label className="sr-only" htmlFor="uq">
        Search by name or email
      </label>
      <Icon name="search" size="s" />
      <input
        id="uq"
        type="search"
        placeholder="Name or email"
        autoComplete="off"
        value={text}
        onChange={e => setText(e.target.value)}
      />
    </form>
  );
}
