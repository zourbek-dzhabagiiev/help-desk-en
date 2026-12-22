import { createContext, useContext, useEffect } from 'react';

export interface Crumb {
  label: string;
  /* Без адреса — последняя крошка, текущая страница */
  to?: string;
  /* Номер заявки и подобное набирается моноширинными цифрами */
  num?: boolean;
}

/* Что экран сообщает оболочке: заголовок в шапке и вкладке, крошки, нужен ли поиск */
export interface PageMeta {
  title: string;
  docTitle?: string;
  crumbs?: readonly Crumb[];
  search?: boolean;
}

export const EMPTY_META: PageMeta = { title: '' };

interface PageMetaValue {
  meta: PageMeta;
  setMeta: (meta: PageMeta) => void;
}

export const PageMetaContext = createContext<PageMetaValue | null>(null);

export const usePageMetaState = (): PageMetaValue => {
  const value = useContext(PageMetaContext);
  if (!value) throw new Error('usePageMeta вызван вне Shell');
  return value;
};

const APP_TITLE = 'Campus Desk';

/* Данные сравниваются по содержимому, поэтому новый массив крошек на каждый рендер не зацикливает эффект */
export function usePageMeta(meta: PageMeta): void {
  const { setMeta } = usePageMetaState();
  const key = JSON.stringify(meta);
  useEffect(() => {
    const next = JSON.parse(key) as PageMeta;
    setMeta(next);
    document.title = `${next.docTitle ?? next.title} · ${APP_TITLE}`.replace(/^ · /, '');
  }, [key, setMeta]);
}
