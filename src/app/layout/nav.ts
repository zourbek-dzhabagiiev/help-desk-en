import type { IconName } from '@/shared/ui/icon-names';
import { can, isAdmin, type ViewerOrNull } from '@/entities/user/model/roles';

export interface NavItem {
  path: string;
  label: string;
  icon: IconName;
  visible: (me: ViewerOrNull) => boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/', label: 'Обзор', icon: 'house', visible: isAdmin },
  { path: '/tickets', label: 'Заявки', icon: 'clipboard-list', visible: () => true },
  { path: '/new', label: 'Создать', icon: 'plus', visible: can.create },
  { path: '/map', label: 'Карта', icon: 'map', visible: isAdmin },
  { path: '/reports', label: 'Отчёты', icon: 'chart-column', visible: can.reports },
  { path: '/users', label: 'Пользователи', icon: 'users', visible: can.users },
];

/* Порядок разделов в нижней панели телефона: «Создать» первой, остальное уходит в «Ещё».
   Уведомления сюда не входят: колокольчик уже есть в шапке. */
const TAB_ORDER = ['/new', '/', '/tickets', '/map'];

export const visibleNav = (me: ViewerOrNull): NavItem[] => NAV_ITEMS.filter(n => n.visible(me));

export function splitForTabBar(items: readonly NavItem[]): { tabs: NavItem[]; extra: NavItem[] } {
  const tabs = items
    .filter(n => TAB_ORDER.includes(n.path))
    .sort((a, b) => TAB_ORDER.indexOf(a.path) - TAB_ORDER.indexOf(b.path));
  return { tabs, extra: items.filter(n => !tabs.includes(n)) };
}

/* Обзор подсвечивается только на «/», остальные разделы — и на вложенных адресах */
export const isCurrent = (itemPath: string, current: string): boolean =>
  itemPath === '/' ? current === '/' : current.startsWith(itemPath);
