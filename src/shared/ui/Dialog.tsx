import { useId, useRef, type ReactNode } from 'react';
import { BusyButton } from './BusyButton';
import { Icon } from './Icon';
import type { IconName } from './icon-names';
import { useDialogLifecycle } from './use-dialog-lifecycle';
import { useDialogSubmit } from './use-dialog-submit';

interface DialogProps {
  title: string;
  /* The dialog lives while mounted: called after closing so the parent removes it */
  onClose: () => void;
  /* Async action. Throw on failure: the text appears under the form and the dialog stays */
  onSubmit?: () => void | Promise<void>;
  ok?: string;
  okIcon?: IconName;
  cancel?: string;
  danger?: boolean;
  wide?: boolean;
  children?: ReactNode;
}

interface DialogFooterProps extends Pick<DialogProps, 'ok' | 'okIcon' | 'cancel' | 'danger'> {
  busy: boolean;
  onCancel: () => void;
}

function DialogFooter({ ok, okIcon, cancel, danger, busy, onCancel }: DialogFooterProps) {
  return (
    <div className="df">
      <button type="button" className="btn ghost" onClick={onCancel}>
        {cancel}
      </button>
      <BusyButton type="submit" className={danger ? 'btn danger solid' : 'btn pri'} busy={busy}>
        {okIcon && <Icon name={okIcon} />}
        {ok}
      </BusyButton>
    </div>
  );
}

export function Dialog({ title, onClose, onSubmit, wide, children, ...labels }: DialogProps) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const { closing, requestClose } = useDialogLifecycle(ref, onClose);
  const { busy, error, submit } = useDialogSubmit(onSubmit, requestClose);
  const classes = ['dlg', wide && 'wide', closing && 'out'].filter(Boolean).join(' ');

  return (
    <dialog
      ref={ref}
      className={classes}
      aria-labelledby={titleId}
      onCancel={e => {
        e.preventDefault();
        requestClose();
      }}
    >
      <form noValidate onSubmit={submit}>
        <div className="dh">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="ibtn" aria-label="Close" onClick={requestClose}>
            <Icon name="x" />
          </button>
        </div>
        <div className="db">
          {children}
          <p className="err" role="alert">
            {error}
          </p>
        </div>
        <DialogFooter {...labels} busy={busy} onCancel={requestClose} />
      </form>
    </dialog>
  );
}
