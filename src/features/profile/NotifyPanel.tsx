import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { can } from '@/domain/permissions';
import type { Me } from '@/domain/types';
import { useNotificationPrefs } from '@/state/queries/notifications';
import { useSession } from '@/state/use-session';
import { NotifyForm } from './NotifyForm';

function PrefsBody() {
  const prefs = useNotificationPrefs();
  if (prefs.data) return <NotifyForm initial={prefs.data} />;
  if (prefs.isError)
    return (
      <div role="alert" style={{ display: 'grid', gap: 10 }}>
        <p className="small muted">Не получилось загрузить настройки.</p>
        <div>
          <button type="button" className="btn" onClick={() => void prefs.refetch()}>
            <Icon name="refresh-cw" />
            Повторить
          </button>
        </div>
      </div>
    );
  return <p className="small muted">Загружаем настройки…</p>;
}

/* Якорь `#/profile#notify` ведёт сюда из раздела уведомлений («Настроить») */
function useScrollToHash(ref: RefObject<HTMLElement | null>) {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#notify') ref.current?.scrollIntoView();
  }, [hash, ref]);
}

export function NotifyPanel({ me }: { me: Me }) {
  const panelRef = useRef<HTMLElement | null>(null);
  const { logout } = useSession();
  const staff = can.notifications(me);
  useScrollToHash(panelRef);

  return (
    <section
      ref={panelRef}
      className="panel pad"
      id="notify"
      aria-labelledby="nH"
      style={{ display: 'grid', gap: 14, scrollMarginTop: 90 }}
    >
      <h2 id="nH" style={{ fontSize: 15 }}>
        {staff ? 'Уведомления на почту' : 'Выход'}
      </h2>
      {staff ? (
        <PrefsBody />
      ) : (
        <p className="small muted">О ходе заявки сообщит администратор. Здесь можно выйти.</p>
      )}
      <hr style={{ border: 0, borderTop: '1px solid var(--line2)', width: '100%' }} />
      <div className="row-flex">
        <button type="button" className="btn ghost" onClick={() => void logout()}>
          <Icon name="log-out" />
          Выйти
        </button>
      </div>
    </section>
  );
}
