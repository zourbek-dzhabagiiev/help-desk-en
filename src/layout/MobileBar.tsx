import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/* Нижняя панель главных действий на телефоне (на компьютере CSS её скрывает).
   Основной области нужен отступ снизу: класс на неё ставим вручную, потому что она живёт в Shell. */
export function MobileBar({ children }: { children: ReactNode }) {
  useEffect(() => {
    const page = document.getElementById('page');
    page?.classList.add('has-mbar');
    return () => page?.classList.remove('has-mbar');
  }, []);
  return createPortal(<div className="mbar">{children}</div>, document.body);
}
