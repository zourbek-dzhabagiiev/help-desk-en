import { canTransition, readMotionEnv } from './policy';
import { defaultOrigin, revealRadius, type Point } from './reveal';

const REVEAL_MS = 650;
const GUARD_MS = 500;

/* Новая тема раскрывается кругом от точки нажатия. Без View Transitions или при выключенных
   анимациях тема просто меняется. update вызывается ровно один раз. */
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
    /* Если браузер не дал кадр (скрытая панель), тему всё равно меняем */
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
      .catch(() => {}); /* пропущенный переход — не ошибка */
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
