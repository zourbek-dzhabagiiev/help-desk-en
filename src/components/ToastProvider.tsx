import type { ReactNode } from 'react';
import { Toast } from './Toast';
import { ToastContext } from './toast-context';
import { useToastState } from './use-toast-state';

export function ToastProvider({ children }: { children: ReactNode }) {
  const { active, show, hide } = useToastState();
  const undo = active?.undo;
  return (
    <ToastContext.Provider value={show}>
      {children}
      {active && (
        <Toast
          key={active.id}
          message={active.message}
          leaving={active.leaving}
          onUndo={
            undo &&
            (() => {
              hide();
              undo();
            })
          }
        />
      )}
    </ToastContext.Provider>
  );
}
