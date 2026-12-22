import { useQuery } from '@tanstack/react-query';
import { fetchConsent } from '@/shared/api/endpoints/auth';
import { queryKeys } from '@/shared/api/query-keys';

export const useConsent = () =>
  useQuery({ queryKey: queryKeys.consent, queryFn: fetchConsent, staleTime: Infinity });
