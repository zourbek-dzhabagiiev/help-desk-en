import { Icon } from '@/components/Icon';
import { Page } from '@/layout/Page';
import { StatePanel } from '@/layout/states';

const CRUMBS = [{ label: 'Заявки', to: '/tickets' }, { label: 'Заявка' }];

export function TicketLoading() {
  return (
    <Page title="Заявка" crumbs={CRUMBS}>
      <StatePanel icon="clock" title="Загружаем заявку…" text="Это займёт пару секунд." />
    </Page>
  );
}

export function TicketLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Page title="Заявка" crumbs={CRUMBS}>
      <StatePanel
        icon="circle-alert"
        title="Не получилось загрузить заявку"
        text="Проверьте связь и попробуйте ещё раз."
        alert
      >
        <button type="button" className="btn pri" onClick={onRetry}>
          <Icon name="refresh-cw" />
          Повторить
        </button>
      </StatePanel>
    </Page>
  );
}
