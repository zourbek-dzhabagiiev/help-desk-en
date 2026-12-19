import { useQuery } from '@tanstack/react-query';
import { fetchReports } from '@/api/endpoints/reports';
import type { ReportPeriodQuery, Reports } from '@/domain/types';
import { useIsSignedIn } from '../use-session';
import { queryKeys } from './keys';
import { mapReports } from './reports-data';
import { STALE } from './timing';

export function useReports(query: ReportPeriodQuery) {
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.reports(query),
    queryFn: async (): Promise<Reports> => mapReports(await fetchReports(query)),
    enabled: signedIn,
    staleTime: STALE.reports,
  });
}
