import { useCallback, useState, type MouseEvent } from 'react';

/* The button that opens a menu: its element is the anchor, and focus returns to it */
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
