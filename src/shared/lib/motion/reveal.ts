export interface Point {
  x: number;
  y: number;
}

/* Radius of a circle that covers the whole screen from a point: the distance to the farthest corner */
export function revealRadius(origin: Point, width: number, height: number): number {
  return Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y));
}

export function centerOf(el: Element): Point {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/* Without a source button (menu item, radio) the circle grows from the top right corner, where it usually sits */
export const defaultOrigin = (): Point => ({ x: innerWidth - 40, y: 40 });
