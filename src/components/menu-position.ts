const GAP = 6;
const EDGE = 8;

/* Карточка меню у кнопки: выравнивается по её правому краю, не вылезает за экран
   и раскрывается вверх, если внизу не хватает места */
export function placeMenu(menu: HTMLElement, anchor: HTMLElement): void {
  const r = anchor.getBoundingClientRect();
  const w = menu.offsetWidth;
  const h = menu.offsetHeight;
  const left = Math.max(
    EDGE,
    Math.min(innerWidth - w - EDGE, r.right - w < EDGE ? r.left : r.right - w),
  );
  const up = r.bottom + h + EDGE > innerHeight;
  menu.style.left = `${left}px`;
  menu.style.top = `${up ? Math.max(EDGE, r.top - h - GAP) : r.bottom + GAP}px`;
  menu.style.setProperty(
    '--origin',
    `${Math.abs(left - r.left) < 2 ? 'left' : 'right'} ${up ? 'bottom' : 'top'}`,
  );
}
