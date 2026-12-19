import type { DataRouter, To } from 'react-router-dom';
import { changesScreen } from './screen-change';
import { canTransition, readMotionEnv } from './policy';

const ENTER_MS = 1500;
let enterTimer: ReturnType<typeof setTimeout> | undefined;

/* Блоки нового экрана «поднимаются» по очереди: стили лежат за классом enter на корне приложения */
export function markScreenEntering(): void {
  const root = document.getElementById('root');
  if (!root) return;
  root.classList.add('enter');
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => root.classList.remove('enter'), ENTER_MS);
}

/* Переходы между экранами идут через View Transitions самого роутера; мы лишь решаем, когда их просить.
   Переходы с replace (редиректы из эффектов) не анимируем: flushSync внутри эффекта запрещён. Подмена navigate — единственное место, через которое проходят и ссылки, и программные переходы. */
export function animateRouter(router: DataRouter): DataRouter {
  const navigate: DataRouter['navigate'] = router.navigate.bind(router);
  router.navigate = ((to: To | number | null, options?: Parameters<typeof navigate>[1]) => {
    if (typeof to === 'number') return navigate(to);
    const smooth =
      to !== null &&
      !options?.replace &&
      changesScreen(router.state.location.pathname, to) &&
      canTransition(readMotionEnv());
    return navigate(to, smooth ? { ...options, viewTransition: true, flushSync: true } : options);
  }) as DataRouter['navigate'];

  let shown = router.state.location.pathname;
  router.subscribe(state => {
    if (state.location.pathname === shown) return;
    shown = state.location.pathname;
    markScreenEntering();
  });
  markScreenEntering();
  return router;
}
