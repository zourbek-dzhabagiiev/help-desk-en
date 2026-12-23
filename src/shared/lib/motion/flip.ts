export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlipStep {
  dx: number;
  dy: number;
  sx: number;
  sy: number;
}

const MIN_SHIFT = 1;
const MIN_SCALE_CHANGE = 0.01;

/* How to put an element back from its new place to the old one. null: the shift is invisible or a size is zero */
export function flipStep(from: Box, to: Box): FlipStep | null {
  if (!from.width || !to.width || !from.height || !to.height) return null;
  const step: FlipStep = {
    dx: from.left - to.left,
    dy: from.top - to.top,
    sx: from.width / to.width,
    sy: from.height / to.height,
  };
  const still =
    Math.abs(step.dx) < MIN_SHIFT &&
    Math.abs(step.dy) < MIN_SHIFT &&
    Math.abs(step.sx - 1) < MIN_SCALE_CHANGE;
  return still ? null : step;
}

export function playFlip(el: HTMLElement, step: FlipStep): void {
  el.animate(
    [
      { translate: `${step.dx}px ${step.dy}px`, scale: `${step.sx} ${step.sy}` },
      { translate: '0 0', scale: '1 1' },
    ],
    { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' },
  );
}

/* Positions of just-removed elements: a new element with the same name starts from them.
   A record lives until the current React commit ends: the “old place” belongs to the same re-render. */
const removed = new Map<string, Box>();

export function rememberBox(name: string, box: Box): void {
  removed.set(name, box);
  queueMicrotask(() => {
    if (removed.get(name) === box) removed.delete(name);
  });
}

export function takeBox(name: string): Box | undefined {
  const box = removed.get(name);
  removed.delete(name);
  return box;
}
