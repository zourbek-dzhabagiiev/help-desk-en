type Axis = 'vertical' | 'horizontal';

const STEP_KEYS: Record<Axis, { next: string; prev: string }> = {
  vertical: { next: 'ArrowDown', prev: 'ArrowUp' },
  horizontal: { next: 'ArrowRight', prev: 'ArrowLeft' },
};

/* Where arrows, Home and End move focus in a list of `count` items.
   The list wraps around; `current` is -1 when no item is focused yet.
   null: not a navigation key. */
export function rovingIndex(
  key: string,
  current: number,
  count: number,
  axis: Axis,
): number | null {
  if (count === 0) return null;
  const { next, prev } = STEP_KEYS[axis];
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === next) return (current + 1) % count;
  if (key === prev) return current < 0 ? count - 1 : (current - 1 + count) % count;
  return null;
}
