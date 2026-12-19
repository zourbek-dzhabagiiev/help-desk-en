import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/state/query-client';
import { SessionProvider } from '@/state/session';

/* Экраны и маршруты подключаются в следующих задачах плана */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>{null}</SessionProvider>
    </QueryClientProvider>
  );
}
