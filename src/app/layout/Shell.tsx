import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router-dom';
import type { Me } from '@/shared/auth/user';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';
import { AppearancePanel } from './AppearancePanel';
import { ErrorBoundary } from './ErrorBoundary';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';
import { Topbar } from './Topbar';
import { EMPTY_META, PageMetaContext, type PageMeta } from '@/shared/ui/page/page-meta';

/* Раздел меню, подсвеченный на этом экране: карточка заявки подсвечивает «Заявки» (handle.nav в routes) */
function useCurrentNav(pathname: string): string {
  const matches = useMatches();
  for (const match of [...matches].reverse()) {
    const handle = match.handle as { nav?: string } | undefined;
    if (handle?.nav) return handle.nav;
  }
  return pathname;
}

/* После перехода на другой раздел начинаем читать с начала: прокрутка вверх и фокус на содержимое */
function useFocusOnNavigate(pathname: string, page: React.RefObject<HTMLElement | null>) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scrollTo(0, 0);
    page.current?.focus({ preventScroll: true });
  }, [pathname, page]);
}

export function Shell({ me }: { me: Me }) {
  const { pathname } = useLocation();
  const { prefs } = useUiPrefs();
  const page = useRef<HTMLElement>(null);
  const [meta, setMeta] = useState<PageMeta>(EMPTY_META);
  const metaValue = useMemo(() => ({ meta, setMeta }), [meta]);
  const current = useCurrentNav(pathname);
  useFocusOnNavigate(pathname, page);

  /* Адрес #page сломал бы маршрут (#/…), поэтому переводим фокус сами */
  const skip = (e: MouseEvent) => {
    e.preventDefault();
    page.current?.focus();
  };

  return (
    <PageMetaContext.Provider value={metaValue}>
      <a className="skip" href="#page" onClick={skip}>
        Перейти к содержимому
      </a>
      <div className={prefs.railOff ? 'shell rail-off' : 'shell'}>
        <Sidebar me={me} current={current} />
        <div className="main">
          <Topbar me={me} pathname={pathname} />
          <main ref={page} className="page" id="page" tabIndex={-1}>
            <ErrorBoundary key={pathname}>
              <Outlet />
            </ErrorBoundary>
          </main>
        </div>
      </div>
      <TabBar me={me} current={current} />
      <AppearancePanel />
    </PageMetaContext.Provider>
  );
}
