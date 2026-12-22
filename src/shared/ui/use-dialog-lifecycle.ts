import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';

const CLOSE_MS = 200;
const PAGE = '#page';
const FIRST_FIELD = '.db :is(input, textarea, select):not(:disabled):not([type="hidden"])';

/* Открывает <dialog> модально при появлении, закрывает с анимацией и возвращает фокус на кнопку,
   с которой диалог открыли. Фокус при открытии уходит на первое поле, а не на «×» */
export function useDialogLifecycle(ref: RefObject<HTMLDialogElement | null>, onClose: () => void) {
  const { prefs } = useUiPrefs();
  const [opener] = useState(() => document.activeElement);
  const [closing, setClosing] = useState(false);
  const timer = useRef<number>(undefined);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
    }
    const finish = () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      onCloseRef.current();
      /* Успешное действие часто убирает саму кнопку (статус сменился): фокус не должен пропасть */
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (document.activeElement === document.body)
            document.querySelector<HTMLElement>(PAGE)?.focus();
        }),
      );
    };
    dialog?.addEventListener('close', finish);
    return () => {
      dialog?.removeEventListener('close', finish);
      window.clearTimeout(timer.current);
    };
  }, [ref, opener]);

  const requestClose = useCallback(() => {
    if (closing) return;
    if (prefs.motion === 'off') {
      ref.current?.close();
      return;
    }
    setClosing(true);
    timer.current = window.setTimeout(() => ref.current?.close(), CLOSE_MS);
  }, [closing, prefs.motion, ref]);

  return { closing, requestClose };
}
