import { useLayoutEffect, useRef, type RefObject } from 'react';
import {
  playFlip,
  flipStep,
  rememberBox,
  takeBox,
  canAnimate,
  readMotionEnv,
} from '@/shared/lib/motion';

/* A named element flows to where it appeared from the spot where one with the same name just vanished.
   This moves the menu and tab “pill” to the new item although React sees two different nodes. */
export function useFlip<T extends HTMLElement>(name: string | undefined): RefObject<T | null> {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !name) return;
    const was = takeBox(name);
    const step =
      was && canAnimate(readMotionEnv()) ? flipStep(was, el.getBoundingClientRect()) : null;
    if (step) playFlip(el, step);
    return () => rememberBox(name, el.getBoundingClientRect());
  }, [name]);
  return ref;
}
