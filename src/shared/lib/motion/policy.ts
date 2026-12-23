import type { Motion } from '@/shared/lib/ui-prefs';

export interface MotionEnv {
  still: boolean;
  hidden: boolean;
  supportsViewTransitions: boolean;
}

/* “Animations: off” in the profile and the system “reduce motion” setting stop everything alike */
export const isStill = (motion: Motion, reducedPreference: boolean): boolean =>
  motion === 'off' || reducedPreference;

/* A hidden tab gets no frames: a transition would never finish and a counter wouldn’t move */
export const canAnimate = (env: MotionEnv): boolean => !env.still && !env.hidden;

export const canTransition = (env: MotionEnv): boolean =>
  env.supportsViewTransitions && canAnimate(env);

/* The preferences provider sets the “still” class, so it is the single source of truth for non-React code too */
export function readMotionEnv(): MotionEnv {
  return {
    still: document.documentElement.classList.contains('still'),
    hidden: document.hidden,
    supportsViewTransitions: 'startViewTransition' in document,
  };
}
