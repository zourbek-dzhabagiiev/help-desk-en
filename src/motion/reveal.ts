export interface Point {
  x: number;
  y: number;
}

/* Радиус круга, который от точки накрывает весь экран: расстояние до самого дальнего угла */
export function revealRadius(origin: Point, width: number, height: number): number {
  return Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y));
}

export function centerOf(el: Element): Point {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/* Без кнопки-источника (пункт меню, радиокнопка) круг растёт из правого верхнего угла, где она обычно стоит */
export const defaultOrigin = (): Point => ({ x: innerWidth - 40, y: 40 });
