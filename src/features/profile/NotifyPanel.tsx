import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { can } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import { useNotificationPrefs } from '@/shared/api/notifications/queries';
import { useSession } from '@/shared/auth/use-session';
import { NotifyForm } from './NotifyForm';

function PrefsBody() {
  const prefs = useNotificationPrefs();
  if (prefs.data) return <NotifyForm initial={prefs.data} />;
  if (prefs.isError)
    return (
      <div role="alert" className="grid-10">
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
      className="panel pad grid-14 scroll-mt-90"
      id="notify"
      aria-labelledby="nH"
    >
      <h2 id="nH" className="fs-15">
        {staff ? 'Уведомления на почту' : 'Выход'}
      </h2>
      {staff ? (
        <PrefsBody />
      ) : (
        <p className="small muted">О ходе заявки сообщит администратор. Здесь можно выйти.</p>
      )}
      <hr className="rule" />
      <div className="row-flex">
        <button type="button" className="btn ghost" onClick={() => void logout()}>
          <Icon name="log-out" />
          Выйти
        </button>
      </div>
    </section>
  );
}
