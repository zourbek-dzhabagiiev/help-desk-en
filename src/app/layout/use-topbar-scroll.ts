import { useEffect, useState } from 'react';

/* Header: the glass appears on scroll, and once the page heading is out of view the header shows its name */
const FLOAT_OFFSET = 4;

export function useTopbarScroll(topbar: React.RefObject<HTMLElement | null>, title: string) {
  const [scrolled, setScrolled] = useState(false);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const update = () => {
      const top = topbar.current;
      if (!top) return;
      setScrolled(scrollY > FLOAT_OFFSET);
      const h1 = document.querySelector('.phead h1');
      setStuck(
        !!h1 &&
          h1.getBoundingClientRect().bottom < top.getBoundingClientRect().bottom - FLOAT_OFFSET,
      );
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, [topbar, title]);

  return { scrolled, stuck };
}
