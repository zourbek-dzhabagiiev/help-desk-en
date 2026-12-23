import { useEffect, useRef } from 'react';

interface ToastProps {
  message: string;
  leaving: boolean;
  onUndo?: () => void;
}

/* A toast is a manual popover: in the top layer it shows above open dialogs and “Appearance” */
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
          Undo
        </button>
      ) : null}
    </div>
  );
}
