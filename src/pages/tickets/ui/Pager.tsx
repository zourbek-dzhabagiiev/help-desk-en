import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui';
import type { Page } from '../model/filter';
import { patchParams } from '../model/query';

interface PagerProps {
  page: Page<unknown>;
  params: URLSearchParams;
}

interface PagerLinkProps {
  to: string | null;
  children: React.ReactNode;
}

/* An unavailable link stays in place, so the buttons don’t jump */
function PagerLink({ to, children }: PagerLinkProps) {
  if (to === null) {
    return (
      <a className="btn sm" aria-disabled="true">
        {children}
      </a>
    );
  }
  return (
    <Link className="btn sm" to={{ search: to }}>
      {children}
    </Link>
  );
}

export function Pager({ page, params }: PagerProps) {
  /* The first page has no page parameter, to keep the URL clean */
  const href = (n: number) => patchParams(params, { page: n > 1 ? String(n) : '' }).toString();
  return (
    <div className="pager">
      <span className="num">
        {page.from}–{page.to} of {page.total}
      </span>
      {page.pages > 1 && (
        <>
          <PagerLink to={page.page > 1 ? href(page.page - 1) : null}>
            <Icon name="chevron-left" size="s" />
            Previous
          </PagerLink>
          <PagerLink to={page.page < page.pages ? href(page.page + 1) : null}>
            Next
            <Icon name="chevron-right" size="s" />
          </PagerLink>
        </>
      )}
    </div>
  );
}
