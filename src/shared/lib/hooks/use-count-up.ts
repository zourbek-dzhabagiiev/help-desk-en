import { useEffect, useRef, useState } from 'react';
import { COUNT_DURATION, countTarget, countValue } from '@/shared/lib/motion/count';
import { canAnimate, readMotionEnv } from '@/shared/lib/motion/policy';

/* Число «добегает» до значения только при первом показе; обновление данных потом не пересчитывает его */
export function useCountUp(value: number | string): number | string {
  const target = countTarget(value);
  const [initial] = useState(() => target !== null && canAnimate(readMotionEnv()));
  const [elapsed, setElapsed] = useState<number | null>(initial ? 0 : null);
  const played = useRef(false);

  useEffect(() => {
    if (!initial || played.current) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const spent = now - start;
      if (spent >= COUNT_DURATION) {
        played.current = true;
        setElapsed(null);
        return;
      }
      setElapsed(spent);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [initial]);

  return elapsed === null || target === null ? value : countValue(target, elapsed);
}
