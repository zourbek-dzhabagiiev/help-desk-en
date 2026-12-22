import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import type { Me } from '@/shared/auth/user';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { Crumbs } from './Crumbs';
import { TicketSearch } from './TicketSearch';
import { TopTools } from './TopTools';
import { usePageMetaState, type PageMeta } from '@/shared/ui/page/page-meta';
import { useTopbarScroll } from './use-topbar-scroll';

interface TopbarProps {
  me: Me;
  pathname: string;
}

function PagePath({ meta }: { meta: PageMeta }) {
  return (
    <div className="tb-path">
      {meta.crumbs && <Crumbs items={meta.crumbs} />}
      {meta.title && (
        <span className="tb-title" aria-hidden="true">
          {meta.crumbs && <Icon name="chevron-right" size="s" />}
          <span>{meta.title}</span>
        </span>
      )}
    </div>
  );
}

export function Topbar({ me, pathname }: TopbarProps) {
  const { meta } = usePageMetaState();
  const { prefs, toggleRail } = useUiPrefs();
  const [params] = useSearchParams();
  const ref = useRef<HTMLElement>(null);
  const [searching, setSearching] = useState(false);
  const { scrolled, stuck } = useTopbarScroll(ref, meta.title);
  const searchable = meta.search !== false;
  const initialQuery = pathname === '/tickets' ? (params.get('q') ?? '') : '';
  const railLabel = prefs.railOff ? 'Развернуть меню' : 'Свернуть меню';
  const className = ['top', scrolled && 'scrolled', stuck && 'stuck', searching && 'searching']
    .filter(Boolean)
    .join(' ');

  return (
    <header ref={ref} className={className}>
      <button
        type="button"
        className="ibtn rail-btn"
        aria-controls="rail"
        aria-expanded={!prefs.railOff}
        aria-label={railLabel}
        title={railLabel}
        onClick={toggleRail}
      >
        <Icon name="panel-left" />
      </button>
      <Link className="brand-m" to="/" aria-label="Campus Desk, на главную">
        <BrandLogo />
      </Link>
      <PagePath meta={meta} />
      {searchable && (
        <TicketSearch
          key={initialQuery}
          me={me}
          initial={initialQuery}
          expanded={searching}
          onCollapse={() => setSearching(false)}
        />
      )}
      <TopTools
        me={me}
        current={pathname}
        searchable={searchable}
        onSearch={() => setSearching(true)}
      />
    </header>
  );
}
