import { useQuery } from '@tanstack/react-query';
import { fetchReports } from '@/shared/api/endpoints/reports';
import type { ReportPeriodQuery, Reports } from '@/shared/api/reports-model';
import { useIsSignedIn } from '@/shared/auth/use-session';
import { queryKeys } from '@/shared/api/query-keys';
import { mapReports } from './reports-data';
import { STALE } from '@/shared/api/timing';

export function useReports(query: ReportPeriodQuery) {
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.reports(query),
    queryFn: async (): Promise<Reports> => mapReports(await fetchReports(query)),
    enabled: signedIn,
    staleTime: STALE.reports,
  });
}
