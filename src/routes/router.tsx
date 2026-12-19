import type { ReactNode } from 'react';
import { createHashRouter, type RouteObject } from 'react-router-dom';
import { LoginScreen } from '@/features/auth/LoginScreen';
import { RegisterScreen } from '@/features/auth/RegisterScreen';
import { HomeScreen } from '@/features/home/HomeScreen';
import { MapScreen } from '@/features/map/MapScreen';
import { NotificationsScreen } from '@/features/notifications/NotificationsScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { ReportsScreen } from '@/features/reports/ReportsScreen';
import { CreateTicketScreen } from '@/features/tickets/create/CreateTicketScreen';
import { TicketScreen } from '@/features/tickets/detail/TicketScreen';
import { TicketsScreen } from '@/features/tickets/list/TicketsScreen';
import { UsersScreen } from '@/features/users/UsersScreen';
import { animateRouter } from '@/motion/router-motion';
import { NotFound, RouteError } from '@/layout/states';
import { HomeGate, ProtectedShell, PublicGate, RoleGuard } from './guards';
import { specFor, type RoutePath } from './table';

/* Права и раздел меню берутся из таблицы маршрутов, чтобы они не расходились с экранами */
function guarded(path: RoutePath, element: ReactNode): RouteObject {
  const spec = specFor(path);
  return {
    path,
    handle: { nav: spec.nav },
    element: <RoleGuard rule={spec}>{element}</RoleGuard>,
  };
}

export const routes: RouteObject[] = [
  {
    element: <PublicGate />,
    errorElement: <RouteError />,
    children: [
      { path: '/login', element: <LoginScreen /> },
      { path: '/register', element: <RegisterScreen /> },
    ],
  },
  {
    element: <ProtectedShell />,
    errorElement: <RouteError />,
    children: [
      {
        path: '/',
        element: (
          <HomeGate>
            <HomeScreen />
          </HomeGate>
        ),
      },
      guarded('/tickets', <TicketsScreen />),
      guarded('/t/:id', <TicketScreen />),
      guarded('/new', <CreateTicketScreen />),
      guarded('/map', <MapScreen />),
      guarded('/notifications', <NotificationsScreen />),
      guarded('/profile', <ProfileScreen />),
      guarded('/reports', <ReportsScreen />),
      guarded('/users', <UsersScreen />),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => animateRouter(createHashRouter(routes));
