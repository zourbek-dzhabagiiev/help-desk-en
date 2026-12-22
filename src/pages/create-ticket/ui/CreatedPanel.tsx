import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { slaSummary } from '../model/urgency';

/* Экран «Заявка принята» */
export function CreatedPanel({ ticket }: { ticket: Ticket }) {
  const sla = slaSummary(ticket.priority);
  const title = useRef<HTMLHeadingElement>(null);
  /* Кнопка отправки исчезла вместе с формой: фокус переводим на заголовок результата */
  useEffect(() => title.current?.focus(), []);
  return (
    <section className="panel state" aria-labelledby="created-title">
      <Icon name="circle-check" size="l" />
      <h2 id="created-title" ref={title} tabIndex={-1}>
        Заявка <span className="num">{ticket.number}</span> принята
      </h2>
      <p>
        Диспетчер назначит исполнителя в течение {sla.react}, работы выполнят за {sla.done}. О
        каждом шаге придёт уведомление.
      </p>
      <div className="row-flex">
        <Link className="btn pri" to={`/t/${ticket.id}`}>
          Открыть заявку
        </Link>
        <Link className="btn" to="/new">
          Создать ещё одну
        </Link>
      </div>
    </section>
  );
}
