import { useSearchParams } from 'react-router-dom';
import { Icon, Page, StatePanel } from '@/shared/ui';
import { useRefs, useTicket, parseTicketId } from '@/entities/ticket';
import { useSession } from '@/shared/auth';
import { CreatedPanel } from './CreatedPanel';
import { CreateForm } from './CreateForm';

const TITLE = 'Новая заявка';

/* Маршрут /new: форма, а после отправки — /new?done=<id> с экраном «Заявка принята».
   Помещение можно передать в адресе: /new?loc=<id> (так открывает форму карта кампуса). */
export function CreateTicketScreen() {
  const { me } = useSession();
  const [params] = useSearchParams();
  const refs = useRefs();
  const doneId = parseTicketId(params.get('done') ?? undefined);
  const done = useTicket(doneId);

  const prefillRoom = parseTicketId(params.get('loc') ?? undefined);

  if (!me) return null;
  if (doneId !== null && done.data) {
    return (
      <Page title="Заявка отправлена">
        <CreatedPanel ticket={done.data} />
      </Page>
    );
  }
  if (refs.isError) {
    return (
      <Page title={TITLE}>
        <StatePanel
          icon="circle-alert"
          title="Не получилось загрузить форму"
          text="Проверьте связь и попробуйте ещё раз."
          alert
        >
          <button type="button" className="btn pri" onClick={() => void refs.refetch()}>
            <Icon name="refresh-cw" />
            Повторить
          </button>
        </StatePanel>
      </Page>
    );
  }
  if (!refs.data || (doneId !== null && done.isPending)) {
    return (
      <Page title={TITLE}>
        <StatePanel icon="clock" title="Загружаем…" text="Это займёт пару секунд." />
      </Page>
    );
  }
  return (
    <Page title={TITLE} sub="Черновик сохраняется, пока вы заполняете.">
      <CreateForm me={me} refs={refs.data} prefillRoom={prefillRoom} />
    </Page>
  );
}
