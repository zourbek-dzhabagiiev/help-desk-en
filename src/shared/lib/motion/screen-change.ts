import type { To } from 'react-router-dom';

/* Плавно меняем только экран целиком. Смена вкладки или фильтра в адресе (?b=B, ?q=…) остаётся мгновенной:
   переход «замораживает» страницу, а вкладки и поиск должны отвечать сразу. */
export function changesScreen(currentPath: string, to: To): boolean {
  const target = typeof to === 'string' ? to.split(/[?#]/)[0] : to.pathname;
  return !!target && target !== currentPath;
}
