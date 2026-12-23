import { createContext, useContext } from 'react';

/* Passing undo adds an “Undo” button to the toast */
export type ShowToast = (message: string, undo?: () => void) => void;

export const ToastContext = createContext<ShowToast | null>(null);

export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast called outside ToastProvider');
  return show;
}
