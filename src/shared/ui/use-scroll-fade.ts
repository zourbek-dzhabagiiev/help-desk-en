import { useEffect, type RefObject } from 'react';
import { scrollEdges } from './scroll-edges';

/* Marks the sides of a sideways-scrolling strip that hide content; desk.css fades them */
export function useScrollFade(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const { start, end } = scrollEdges(el);
      el.toggleAttribute('data-more-start', start);
      el.toggleAttribute('data-more-end', end);
    };
    const resize = new ResizeObserver(update);
    /* Items are observed too: their width changes without the strip resizing (web font, counters) */
    [el, ...el.children].forEach(node => resize.observe(node));
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      el.removeEventListener('scroll', update);
    };
  });
}
