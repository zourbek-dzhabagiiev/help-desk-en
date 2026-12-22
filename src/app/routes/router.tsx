import type { ComponentType } from 'react';
import { createHashRouter, type RouteObject } from 'react-router-dom';
import { BootScreen } from '@/app/layout/BootScreen';
import { NotFound } from '@/shared/ui';
import { RouteError } from '@/app/layout/RouteError';
import { animateRouter } from '@/shared/lib/motion';
import { HomeGate, ProtectedShell, PublicGate, RoleGuard } from './guards';
import { specFor, type RoutePath } from './table';

/* Каждый экран — отдельный чанк, он загружается при первом переходе */
type ScreenLoader = () => Promise<ComponentType>;

const screen =
  (load: ScreenLoader, Wrap = ({ Screen }: { Screen: ComponentType }) => <Screen />) =>
  async () => {
    const Screen = await load();
    return { element: <Wrap Screen={Screen} /> };
  };

/* Права и раздел меню берутся из таблицы маршрутов, чтобы они не расходились с экранами */
function guarded(path: RoutePath, load: ScreenLoader): RouteObject {
  const spec = specFor(path);
  return {
    path,
    handle: { nav: spec.nav },
    lazy: screen(load, ({ Screen }) => (
      <RoleGuard rule={spec}>
        <Screen />
      </RoleGuard>
    )),
  };
}

export const routes: RouteObject[] = [
  {
    element: <PublicGate />,
    errorElement: <RouteError />,
    HydrateFallback: BootScreen,
    children: [
      {
        path: '/login',
        lazy: screen(async () => (await import('@/pages/auth')).LoginScreen),
      },
      {
        path: '/register',
        lazy: screen(async () => (await import('@/pages/auth')).RegisterScreen),
      },
    ],
  },
  {
    element: <ProtectedShell />,
    errorElement: <RouteError />,
    HydrateFallback: BootScreen,
    children: [
      {
        path: '/',
        lazy: screen(
          async () => (await import('@/pages/home')).HomeScreen,
          ({ Screen }) => (
            <HomeGate>
              <Screen />
            </HomeGate>
          ),
        ),
      },
      guarded('/tickets', async () => (await import('@/pages/tickets')).TicketsScreen),
      guarded('/t/:id', async () => (await import('@/pages/ticket')).TicketScreen),
      guarded('/new', async () => (await import('@/pages/create-ticket')).CreateTicketScreen),
      guarded('/map', async () => (await import('@/pages/map')).MapScreen),
      guarded(
        '/notifications',
        async () => (await import('@/pages/notifications')).NotificationsScreen,
      ),
      guarded('/profile', async () => (await import('@/pages/profile')).ProfileScreen),
      guarded('/reports', async () => (await import('@/pages/reports')).ReportsScreen),
      guarded('/users', async () => (await import('@/pages/users')).UsersScreen),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => animateRouter(createHashRouter(routes));
