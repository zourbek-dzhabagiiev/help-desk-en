import { nextStep, slaOf } from '@/entities/ticket/model/sla';
import type { Me, User } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import { SlaBox } from './SlaBox';
import { StepsList } from './StepsList';
import {
  isSlaBreached,
  nextStepHeading,
  nextStepNote,
  slaBoxes,
  stepsView,
} from '../model/ticket-view';

interface NextStepPanelProps {
  ticket: Ticket;
  me: Me;
  findUser: (id: UserId | null) => User | undefined;
}

/* Главный блок карточки: что делать дальше и кто отвечает, сроки и этапы заявки */
export function NextStepPanel({ ticket: t, me, findUser }: NextStepPanelProps) {
  const sla = slaOf(t);
  const step = nextStep(t, me, findUser);
  const note = nextStepNote(step, t.cancel_reason);
  return (
    <section className={isSlaBreached(sla) ? 'panel now bad' : 'panel now'} aria-labelledby="nowH">
      <div className="top2">
        <div className="step">
          <span className="lbl" id="nowH">
            {nextStepHeading(t)}
          </span>
          <span className="what">{step.what}</span>
          {note && <span className="small muted">{note}</span>}
        </div>
        {slaBoxes(sla, me).map(box => (
          <SlaBox key={box.label} {...box} />
        ))}
      </div>
      <StepsList steps={stepsView(t)} status={t.status} />
    </section>
  );
}
