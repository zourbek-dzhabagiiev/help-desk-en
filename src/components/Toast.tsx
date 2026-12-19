import { useEffect, useRef } from 'react';

interface ToastProps {
  message: string;
  leaving: boolean;
  onUndo?: () => void;
}

/* Тост — ручной popover: он попадает в верхний слой и виден поверх открытых диалогов и «Оформления» */
export function Toast({ message, leaving, onUndo }: ToastProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.matches(':popover-open')) el.showPopover();
  }, []);

  return (
    <div
      ref={ref}
      popover="manual"
      className={leaving ? 'toast out' : 'toast'}
      role="status"
      aria-live="polite"
    >
      <span>{message}</span>
      {onUndo ? (
        <button type="button" onClick={onUndo}>
          Отменить
        </button>
      ) : null}
    </div>
  );
}
