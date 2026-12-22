import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { ToastProvider } from '@/shared/ui/ToastProvider';
import { createRouter } from '@/app/routes/router';
import { queryClient } from '@/app/providers/query-client';
import { SessionProvider } from '@/app/providers/session';
import { UiPrefsProvider } from '@/app/providers/ui-prefs';

const router = createRouter();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UiPrefsProvider>
        <ToastProvider>
          <SessionProvider>
            <RouterProvider router={router} />
          </SessionProvider>
        </ToastProvider>
      </UiPrefsProvider>
    </QueryClientProvider>
  );
}
