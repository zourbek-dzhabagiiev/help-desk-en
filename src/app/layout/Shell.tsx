import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router-dom';
import type { Me } from '@/shared/auth';
import { useUiPrefs } from '@/shared/lib/ui-prefs';
import { AppearancePanel } from './AppearancePanel';
import { ErrorBoundary } from './ErrorBoundary';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';
import { Topbar } from './Topbar';
import { EMPTY_META, PageMetaContext, type PageMeta } from '@/shared/ui';

/* The menu section highlighted on this screen: a ticket page highlights “Tickets” (handle.nav in routes) */
function useCurrentNav(pathname: string): string {
  const matches = useMatches();
  for (const match of [...matches].reverse()) {
    const handle = match.handle as { nav?: string } | undefined;
    if (handle?.nav) return handle.nav;
  }
  return pathname;
}

/* After moving to another section, start from the top: scroll up and focus the content */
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

  /* A #page URL would break the route (#/…), so move focus ourselves */
  const skip = (e: MouseEvent) => {
    e.preventDefault();
    page.current?.focus();
  };

  return (
    <PageMetaContext.Provider value={metaValue}>
      <a className="skip" href="#page" onClick={skip}>
        Skip to content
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
