import { createContext, useContext } from 'react';

/* undo — если передан, в тосте появляется кнопка «Отменить» */
export type ShowToast = (message: string, undo?: () => void) => void;

export const ToastContext = createContext<ShowToast | null>(null);

export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast вызван вне ToastProvider');
  return show;
}
