import { useRef, useState, type FormEvent } from 'react';
import { dialogErrorText } from './dialog-error';

/* Dialog form submit: repeat submits are ignored while the action runs,
   an exception becomes error text, success closes the dialog */
export function useDialogSubmit(
  action: (() => void | Promise<void>) | undefined,
  close: () => void,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (running.current) return;
    setError('');
    running.current = true;
    setBusy(true);
    try {
      await action?.();
    } catch (err) {
      const text = dialogErrorText(err);
      if (text) {
        setError(text);
        return;
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
    close();
  };
  return { busy, error, submit };
}
