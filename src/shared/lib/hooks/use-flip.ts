import { useLayoutEffect, useRef, type RefObject } from 'react';
import { playFlip, flipStep, rememberBox, takeBox } from '@/shared/lib/motion/flip';
import { canAnimate, readMotionEnv } from '@/shared/lib/motion/policy';

/* Элемент с именем перетекает туда, где появился, с места, где только что исчез элемент с тем же именем.
   Так «пилюля» меню и вкладок переезжает на новый пункт, хотя в React это два разных узла. */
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
