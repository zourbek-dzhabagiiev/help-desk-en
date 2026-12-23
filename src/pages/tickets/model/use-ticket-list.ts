import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { rootCategory, canSee, type Ticket, type Refs } from '@/entities/ticket';
import type { Me } from '@/shared/auth';
import { filterTickets, paginate, sortTickets } from './filter';
import { hasFilters, parseListQuery, patchParams } from './query';
import { currentView, viewsFor } from './views';

/* Everything on the screen is derived from tickets and the URL; the URL is the only state */
export function useTicketList(me: Me, tickets: readonly Ticket[], refs: Refs) {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => parseListQuery(params), [params]);
  const views = viewsFor(me);
  const view = currentView(views, query.view);

  const visible = useMemo(() => tickets.filter(t => canSee(t, me)), [tickets, me]);
  const counts = useMemo(() => views.map(v => visible.filter(v.test).length), [views, visible]);
  const page = useMemo(() => {
    const found = filterTickets(visible.filter(view.test), query, refs);
    return paginate(sortTickets(found, query.sort), query.page);
  }, [visible, view, query, refs]);

  const roots = useMemo(
    () => refs.categories.filter(c => c.id === rootCategory(refs.categories, c.id).id),
    [refs.categories],
  );

  return {
    query,
    params,
    views,
    view,
    counts,
    page,
    rootCategories: roots,
    filtered: hasFilters(query),
    /* Filters replace the URL in place (no history entry) and go back to the first page */
    setFilter: (name: string, value: string) =>
      setParams(patchParams(params, { [name]: value, page: '' }), { replace: true }),
    reset: () => setParams(query.view ? { view: query.view } : {}, { replace: true }),
  };
}
