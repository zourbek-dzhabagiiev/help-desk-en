import { useQuery } from '@tanstack/react-query';
import { fetchReports, type ReportPeriodQuery, type Reports, queryKeys, STALE } from '@/shared/api';
import { useIsSignedIn } from '@/shared/auth';
import { mapReports } from './reports-data';

export function useReports(query: ReportPeriodQuery) {
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.reports(query),
    queryFn: async (): Promise<Reports> => mapReports(await fetchReports(query)),
    enabled: signedIn,
    staleTime: STALE.reports,
  });
}
