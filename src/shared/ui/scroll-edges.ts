interface ScrollBox {
  scrollLeft: number;
  clientWidth: number;
  scrollWidth: number;
}

export function scrollEdges({ scrollLeft, clientWidth, scrollWidth }: ScrollBox) {
  const hidden = scrollWidth - clientWidth;
  return { start: scrollLeft > 1, end: hidden - scrollLeft > 1 };
}
