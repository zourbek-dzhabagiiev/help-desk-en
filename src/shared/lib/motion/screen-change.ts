import type { To } from 'react-router-dom';

/* Only a whole screen change is animated. Switching a tab or filter in the address (?b=B, ?q=…) stays instant:
   a transition “freezes” the page, while tabs and search must respond at once. */
export function changesScreen(currentPath: string, to: To): boolean {
  const target = typeof to === 'string' ? to.split(/[?#]/)[0] : to.pathname;
  return !!target && target !== currentPath;
}
