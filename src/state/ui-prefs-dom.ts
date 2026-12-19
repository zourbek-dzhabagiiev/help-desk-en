import { CUSTOM_PHOTO_KEY, type Background, type UiPrefs } from './ui-prefs-storage';

const PHONE_QUERY = '(max-width: 760px)';
/* На телефоне стекло плотнее: сквозь прозрачные панели на маленьком экране хуже читается текст */
const PHONE_GLASS_FACTOR = 0.5;

export const isPhone = (): boolean => matchMedia(PHONE_QUERY).matches;

/* Слабые устройства получают облегчённую вёрстку (класс «lite»): стекло дорого размывать на каждом кадре */
export function isLowPower(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const coarsePhone =
    matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 820;
  return (
    coarsePhone ||
    (nav.hardwareConcurrency || 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4 ||
    !!nav.connection?.saveData
  );
}

export function paintTheme(theme: UiPrefs['theme']): void {
  document.documentElement.dataset.theme = theme;
}

export function paintMotion(motion: UiPrefs['motion']): void {
  const root = document.documentElement;
  root.classList.toggle('still', motion === 'off');
  root.classList.toggle('lite', isLowPower());
}

export function paintGlass(transparency: number, phone: boolean): void {
  const factor = phone ? PHONE_GLASS_FACTOR : 1;
  document.documentElement.style.setProperty(
    '--glass-transmission',
    String((transparency / 100) * factor),
  );
}

function backgroundSrc(bg: Exclude<Background, 'none'>): string {
  if (bg === 'custom') return localStorage.getItem(CUSTOM_PHOTO_KEY) ?? '';
  return `${import.meta.env.BASE_URL}assets/bg/${bg}.jpg`;
}

/* Фон — картинка за приложением, вне корня React: её подставляет и убирает эта функция */
export function paintBackground(bg: Background): void {
  const current = document.querySelector<HTMLImageElement>('.bgvideo');
  if (current?.dataset.bg === bg) return;
  current?.remove();
  document.body.classList.toggle('has-video', bg !== 'none');
  if (bg === 'none') return;
  const img = new Image();
  img.className = 'bgvideo';
  img.alt = '';
  img.src = backgroundSrc(bg);
  img.dataset.bg = bg;
  img.setAttribute('aria-hidden', 'true');
  document.body.prepend(img);
}

/* Своя картинка заменяется на месте, даже если выбран тот же «custom» */
export function resetCustomBackground(): void {
  document.querySelector('.bgvideo[data-bg="custom"]')?.remove();
}
