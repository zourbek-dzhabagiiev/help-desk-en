import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/* The bottom bar with primary actions on a phone (CSS hides it on desktop).
   The main area needs bottom padding: we set a class on it by hand, since it lives in Shell. */
export function MobileBar({ children }: { children: ReactNode }) {
  useEffect(() => {
    const page = document.getElementById('page');
    page?.classList.add('has-mbar');
    return () => page?.classList.remove('has-mbar');
  }, []);
  return createPortal(<div className="mbar">{children}</div>, document.body);
}
