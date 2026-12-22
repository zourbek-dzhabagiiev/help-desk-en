import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { BusyButton } from '@/shared/ui/BusyButton';
import { Icon } from '@/shared/ui/Icon';
import { can } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Refs } from '@/entities/ticket/model/refs';
import type { NewDraft } from '../model/draft';
import { stepsFor } from '../model/steps';
import { StepBody } from './StepBody';
import { StepPanel } from './StepPanel';
import { useNewDraft } from '../model/use-new-draft';
import { useNewFiles } from '../model/use-new-files';
import { useSubmitTicket } from '../model/use-submit-ticket';

interface CreateFormProps {
  me: Me;
  refs: Refs;
  /* Помещение из адреса `?loc=` (переход с карты кампуса) */
  prefillRoom: number | null;
}

export function CreateForm({ me, refs, prefillRoom }: CreateFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { draft, patch, discard } = useNewDraft(refs.locations, prefillRoom);
  const files = useNewFiles();
  const form = useSubmitTicket({
    draft,
    categories: refs.categories,
    files: files.items,
    formRef,
    onSent: discard,
  });

  const change = (changes: Partial<NewDraft>) => {
    patch(changes);
    form.clearErrors(changes);
  };

  return (
    <form ref={formRef} className="stack" noValidate onSubmit={e => void form.submit(e)}>
      {stepsFor(can.priority(me)).map((step, i) => (
        <StepPanel key={step.id} number={i + 1} title={step.title}>
          <StepBody
            step={step.id}
            draft={draft}
            refs={refs}
            errors={form.errors}
            files={files}
            sending={form.pending}
            onChange={change}
          />
        </StepPanel>
      ))}
      <p className="sr-only" role="status">
        {form.notice}
      </p>
      <div className="formbar">
        <p className="err" role="alert">
          {form.formError}
        </p>
        <Link className="btn ghost" to="/">
          Отмена
        </Link>
        <BusyButton type="submit" className="btn pri" busy={form.pending} busyLabel="Отправляем…">
          <Icon name="send" />
          Отправить заявку
        </BusyButton>
      </div>
    </form>
  );
}
