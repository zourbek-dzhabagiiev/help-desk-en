import type { IconName } from '@/shared/ui';
import { can, isAdmin, type ViewerOrNull } from '@/entities/user';

export interface NavItem {
  path: string;
  label: string;
  icon: IconName;
  visible: (me: ViewerOrNull) => boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/', label: 'Overview', icon: 'house', visible: isAdmin },
  { path: '/tickets', label: 'Tickets', icon: 'clipboard-list', visible: () => true },
  { path: '/new', label: 'Create', icon: 'plus', visible: can.create },
  { path: '/map', label: 'Map', icon: 'map', visible: isAdmin },
  { path: '/reports', label: 'Reports', icon: 'chart-column', visible: can.reports },
  { path: '/users', label: 'Users', icon: 'users', visible: can.users },
];

/* Section order in the phone tab bar: “Create” comes first, the rest goes to “More”.
   Notifications are left out: the bell is already in the header. */
const TAB_ORDER = ['/new', '/', '/tickets', '/map'];

export const visibleNav = (me: ViewerOrNull): NavItem[] => NAV_ITEMS.filter(n => n.visible(me));

export function splitForTabBar(items: readonly NavItem[]): { tabs: NavItem[]; extra: NavItem[] } {
  const tabs = items
    .filter(n => TAB_ORDER.includes(n.path))
    .sort((a, b) => TAB_ORDER.indexOf(a.path) - TAB_ORDER.indexOf(b.path));
  return { tabs, extra: items.filter(n => !tabs.includes(n)) };
}

/* Overview is highlighted only on “/”, other sections on nested paths too */
export const isCurrent = (itemPath: string, current: string): boolean =>
  itemPath === '/' ? current === '/' : current.startsWith(itemPath);
