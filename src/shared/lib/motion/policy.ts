import type { Motion } from '@/shared/lib/ui-prefs/ui-prefs-storage';

export interface MotionEnv {
  still: boolean;
  hidden: boolean;
  supportsViewTransitions: boolean;
}

/* «Анимации: выключены» в профиле и системное «уменьшить движение» гасят всё одинаково */
export const isStill = (motion: Motion, reducedPreference: boolean): boolean =>
  motion === 'off' || reducedPreference;

/* В скрытой вкладке браузер не рисует кадры: переход не завершился бы, а счётчик не сдвинулся */
export const canAnimate = (env: MotionEnv): boolean => !env.still && !env.hidden;

export const canTransition = (env: MotionEnv): boolean =>
  env.supportsViewTransitions && canAnimate(env);

/* Класс «still» ставит провайдер настроек, поэтому он — единый источник правды и для кода вне React */
export function readMotionEnv(): MotionEnv {
  return {
    still: document.documentElement.classList.contains('still'),
    hidden: document.hidden,
    supportsViewTransitions: 'startViewTransition' in document,
  };
}
