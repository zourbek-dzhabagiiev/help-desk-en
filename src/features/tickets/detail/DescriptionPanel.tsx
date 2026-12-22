import { Icon } from '@/shared/ui/Icon';
import { Panel } from '@/shared/ui/Panel';
import type { Ticket } from '@/entities/ticket/model/ticket';

/* Описание и итоги работы: что сделано, причина отмены, оценка заявителя */
export function DescriptionPanel({ ticket: t }: { ticket: Ticket }) {
  return (
    <Panel title="Описание">
      <div className="pb stack">
        {!t.detail ? (
          <p className="muted">Загружаем описание…</p>
        ) : (
          <p className="desc">
            {t.description || <span className="muted">Заявитель не добавил описание.</span>}
          </p>
        )}
        {t.location_detail && <p className="small muted">Место: «{t.location_detail}»</p>}
        {t.resolution && (
          <div className="note ok">
            <Icon name="circle-check" />
            <span>
              <b>Что сделано.</b> {t.resolution}
            </span>
          </div>
        )}
        {t.cancel_reason && (
          <div className="note bad">
            <Icon name="ban" />
            <span>
              <b>Отменена.</b> {t.cancel_reason}
            </span>
          </div>
        )}
        {t.rating && (
          <div className="note info">
            <Icon name="star" />
            <span>
              <b>Оценка {t.rating} из 5.</b> {t.rating_comment}
            </span>
          </div>
        )}
      </div>
    </Panel>
  );
}
