import { useRef, useState, type FormEvent, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/shared/ui/toast-context';
import { isSessionExpired } from '@/shared/api/errors';
import type { Category } from '@/entities/ticket/model/ticket';
import { useCreateTicket } from '@/entities/ticket/api/ticket-extras';
import type { UploadItem } from '@/entities/ticket/api/upload';
import { buildNewTicket, isReady } from './build';
import type { NewDraft } from './draft';
import { checkDraft } from './check';
import { submitFailure } from './server-errors';
import { useFieldErrors } from './use-field-errors';
import { invalidSummary } from './validate';

interface SubmitArgs {
  draft: NewDraft;
  categories: readonly Category[];
  files: readonly UploadItem[];
  formRef: RefObject<HTMLFormElement | null>;
  onSent: () => void;
}

export function useSubmitTicket({ draft, categories, files, formRef, onSent }: SubmitArgs) {
  const { errors, fail, clearErrors } = useFieldErrors(formRef);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const create = useCreateTicket();
  const navigate = useNavigate();
  const toast = useToast();
  const sending = useRef(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const { errors: found, categoryName } = checkDraft(draft, categories);
    if (Object.keys(found).length || !isReady(draft)) {
      setNotice(invalidSummary(found));
      return fail(found);
    }

    sending.current = true;
    setNotice('');
    setFormError('');
    try {
      const { ticket, failed } = await create.mutateAsync({
        data: buildNewTicket(draft, categoryName),
        files,
      });
      onSent();
      if (failed.length) toast(`Заявка создана, но не все файлы загрузились: ${failed.join(' ')}`);
      navigate(`/new?done=${ticket.id}`);
    } catch (error) {
      sending.current = false;
      if (isSessionExpired(error)) return;
      const failure = submitFailure(error);
      setFormError(failure.message);
      fail(failure.fields);
    }
  };

  return { errors, formError, notice, pending: create.isPending, submit, clearErrors };
}
