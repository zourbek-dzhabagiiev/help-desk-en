import { canTransition, readMotionEnv } from './policy';
import { defaultOrigin, revealRadius, type Point } from './reveal';

const REVEAL_MS = 650;
const GUARD_MS = 500;

/* The new theme unfolds in a circle from the click point. Without View Transitions or with animations
   off, the theme just switches. update is called exactly once. */
export function transitionTheme(origin: Point | undefined, update: () => void): void {
  if (!canTransition(readMotionEnv())) {
    update();
    return;
  }
  const at = origin ?? defaultOrigin();
  const root = document.documentElement;
  let applied = false;
  const apply = () => {
    if (applied) return;
    applied = true;
    update();
  };
  root.dataset.vt = 'theme';
  try {
    const transition = document.startViewTransition(apply);
    /* If the browser gives no frame (hidden pane), the theme still changes */
    const guard = setTimeout(() => {
      apply();
      transition.skipTransition();
    }, GUARD_MS);
    void transition.updateCallbackDone.catch(() => {}).finally(() => clearTimeout(guard));
    const radius = revealRadius(at, innerWidth, innerHeight);
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              `circle(0 at ${at.x}px ${at.y}px)`,
              `circle(${radius}px at ${at.x}px ${at.y}px)`,
            ],
          },
          {
            duration: REVEAL_MS,
            easing: 'cubic-bezier(.4, 0, .2, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {}); /* a skipped transition isn’t an error */
    void transition.finished
      .catch(() => {})
      .finally(() => {
        if (root.dataset.vt === 'theme') delete root.dataset.vt;
      });
  } catch {
    delete root.dataset.vt;
    apply();
  }
}
