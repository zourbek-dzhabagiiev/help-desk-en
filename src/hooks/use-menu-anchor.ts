import { useCallback, useState, type MouseEvent } from 'react';

/* Кнопка, открывающая меню: её элемент служит точкой привязки, и на неё же возвращается фокус */
export function useMenuAnchor() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const toggle = useCallback((e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    setAnchor(prev => (prev === el ? null : el));
  }, []);
  const close = useCallback(
    (refocus: boolean) => {
      if (refocus) anchor?.focus();
      setAnchor(null);
    },
    [anchor],
  );
  return { anchor, toggle, close };
}
