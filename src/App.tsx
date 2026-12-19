import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { ToastProvider } from '@/components/ToastProvider';
import { createRouter } from '@/routes/router';
import { queryClient } from '@/state/query-client';
import { SessionProvider } from '@/state/session';
import { UiPrefsProvider } from '@/state/ui-prefs';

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
