import { createContext, useContext, useEffect } from 'react';

export interface Crumb {
  label: string;
  /* No address means the last crumb, the current page */
  to?: string;
  /* Ticket numbers and the like are set in monospaced digits */
  num?: boolean;
}

/* What a screen tells the shell: header and tab title, breadcrumbs, whether search is needed */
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
  if (!value) throw new Error('usePageMeta called outside Shell');
  return value;
};

const APP_TITLE = 'Campus Desk';

/* Data is compared by content, so a new breadcrumbs array on every render doesn’t loop the effect */
export function usePageMeta(meta: PageMeta): void {
  const { setMeta } = usePageMetaState();
  const key = JSON.stringify(meta);
  useEffect(() => {
    const next = JSON.parse(key) as PageMeta;
    setMeta(next);
    document.title = `${next.docTitle ?? next.title} · ${APP_TITLE}`.replace(/^ · /, '');
  }, [key, setMeta]);
}
