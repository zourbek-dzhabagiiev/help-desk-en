import type { ReactNode } from 'react';
import { usePageMeta, type PageMeta } from './page-meta';

interface PageProps extends PageMeta {
  sub?: ReactNode;
  /* Buttons to the right of the title */
  action?: ReactNode;
  children?: ReactNode;
}

/* Screen wrapper: passes title and breadcrumbs to the header and renders the page heading */
export function Page({ sub, action, children, ...meta }: PageProps) {
  usePageMeta(meta);
  return (
    <>
      {meta.title || action ? (
        <header className="phead">
          <div className="phead-t">
            <h1>{meta.title}</h1>
            {sub ? <p className="sub">{sub}</p> : null}
          </div>
          {action ? <div className="phead-a">{action}</div> : null}
        </header>
      ) : null}
      {children}
    </>
  );
}
