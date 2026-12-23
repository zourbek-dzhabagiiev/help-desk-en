import { useCallback, useEffect, useRef, useState } from 'react';
import { useUiPrefs } from '@/shared/lib/ui-prefs';
import type { ShowToast } from './toast-context';
import { toastLeaveTime, toastLifetime } from './toast-timing';

export interface ActiveToast {
  id: number;
  message: string;
  undo?: () => void;
  leaving: boolean;
}

/* One toast at a time: a new one replaces the old and restarts its timers */
export function useToastState() {
  const { prefs } = useUiPrefs();
  const [active, setActive] = useState<ActiveToast | null>(null);
  const timers = useRef<number[]>([]);
  const counter = useRef(0);

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const hide = useCallback(() => {
    clearTimers();
    setActive(t => (t ? { ...t, leaving: true } : t));
    timers.current.push(
      window.setTimeout(() => setActive(null), toastLeaveTime(prefs.motion === 'off')),
    );
  }, [prefs.motion]);

  const show = useCallback<ShowToast>(
    (message, undo) => {
      clearTimers();
      counter.current += 1;
      setActive({ id: counter.current, message, undo, leaving: false });
      timers.current.push(window.setTimeout(hide, toastLifetime(Boolean(undo))));
    },
    [hide],
  );

  useEffect(() => clearTimers, []);
  return { active, show, hide };
}
