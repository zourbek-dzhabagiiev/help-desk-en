import { useRef, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import { BusyButton } from '@/shared/ui/BusyButton';
import { Icon } from '@/shared/ui/Icon';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { commentDraftKey, isSendable, isSubmitShortcut } from '../model/comments';
import { useCommentDraft } from '../model/use-comment-draft';
import { useSendComment } from '../model/use-send-comment';

interface ComposerProps {
  ticket: Ticket;
  /* Служебный комментарий доступен сотрудникам */
  staff: boolean;
}

interface ComposerFooterProps {
  staff: boolean;
  internal: RefObject<HTMLInputElement | null>;
  pending: boolean;
}

function ComposerFooter({ staff, internal, pending }: ComposerFooterProps) {
  return (
    <div className="cb">
      {staff && (
        <label className="switch">
          <input ref={internal} type="checkbox" />
          Служебный — заявитель не увидит
        </label>
      )}
      <span className="hint hide-m">
        <kbd>Ctrl</kbd>+<kbd>Enter</kbd>
      </span>
      <BusyButton type="submit" className="btn pri sm" busy={pending} busyLabel="Отправляем…">
        <Icon name="send" size="s" />
        Отправить
      </BusyButton>
    </div>
  );
}

export function Composer({ ticket, staff }: ComposerProps) {
  const { text, setText, clear } = useCommentDraft(commentDraftKey(ticket.id));
  const field = useRef<HTMLTextAreaElement>(null);
  const internal = useRef<HTMLInputElement>(null);
  const { send, pending } = useSendComment(ticket.id);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    if (!isSendable(text)) {
      field.current?.focus();
      return;
    }
    const sent = await send(text.trim(), Boolean(internal.current?.checked));
    if (!sent) return;
    clear();
    field.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isSubmitShortcut(e)) return;
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  };

  return (
    <form className="composer mt-14" onSubmit={e => void submit(e)}>
      <label htmlFor="ctext" className="sr-only">
        Комментарий
      </label>
      <textarea
        id="ctext"
        ref={field}
        rows={2}
        maxLength={4000}
        placeholder="Написать комментарий"
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <ComposerFooter staff={staff} internal={internal} pending={pending} />
    </form>
  );
}
