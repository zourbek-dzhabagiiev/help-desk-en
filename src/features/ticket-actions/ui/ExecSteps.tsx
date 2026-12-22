import { Icon, type IconName } from '@/shared/ui';
import { type Status, EXEC_STEPS, type ExecMove } from '@/shared/config';
import { execMove, type Ticket } from '@/entities/ticket';
import type { Me } from '@/shared/auth';

interface ExecStepsProps {
  ticket: Ticket;
  me: Me;
  /* Идёт запрос: пока он не закончился, нажимать нечего */
  busy: boolean;
  /* В карточке кнопки крупные, в таблице — компактные */
  compact?: boolean;
  onMove: (ticket: Ticket, move: ExecMove) => void;
}

/* Кнопки-прямоугольники исполнителя: Новая → В работе → Готово и Отмена.
   Нажимается только то, что правила разрешают из текущего статуса */
export function ExecSteps({ ticket, me, busy, compact = true, onMove }: ExecStepsProps) {
  return (
    <div
      className={compact ? 'xsteps sm' : 'xsteps'}
      role="group"
      aria-label={`Статус заявки ${ticket.number}`}
    >
      {EXEC_STEPS.map(step => {
        const current = (step.of as readonly Status[]).includes(ticket.status);
        const move = execMove(ticket, step.key, me);
        return (
          <button
            key={step.key}
            type="button"
            className={`xstep x-${step.key}${current ? ' cur' : ''}`}
            disabled={!move || busy}
            aria-pressed={current}
            onClick={move ? () => onMove(ticket, move) : undefined}
          >
            <Icon name={step.icon as IconName} size="s" />
            <span>{step.label}</span>
          </button>
        );
      })}
    </div>
  );
}
