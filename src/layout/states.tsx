import { useRouteError } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { StatePanel } from '@/shared/ui/state-views';

/* Ошибка самого маршрута (до того, как отрисовалась оболочка): остаётся только перезагрузить страницу */
export function RouteError() {
  const error = useRouteError();
  const text = error instanceof Error ? error.message : 'Попробуйте обновить страницу.';
  return (
    <StatePanel icon="circle-alert" title="Не получилось открыть страницу" text={text} alert>
      <button type="button" className="btn pri" onClick={() => location.reload()}>
        <Icon name="refresh-cw" />
        Обновить
      </button>
    </StatePanel>
  );
}
