import type { DataRouter, To } from 'react-router-dom';
import { changesScreen } from './screen-change';
import { canTransition, readMotionEnv } from './policy';

const ENTER_MS = 1500;
let enterTimer: ReturnType<typeof setTimeout> | undefined;

/* Blocks of a new screen “rise” in turn: the styles sit behind the enter class on the app root */
export function markScreenEntering(): void {
  const root = document.getElementById('root');
  if (!root) return;
  root.classList.add('enter');
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => root.classList.remove('enter'), ENTER_MS);
}

/* Screen changes use the router’s own View Transitions; we only decide when to ask for them.
   Replace navigations (redirects from effects) aren’t animated: flushSync is forbidden inside an effect. Wrapping navigate is the one place both links and programmatic navigation pass through. */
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
