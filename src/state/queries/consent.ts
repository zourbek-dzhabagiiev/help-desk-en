import { useQuery } from '@tanstack/react-query';
import { fetchConsent } from '@/api/endpoints/auth';
import { queryKeys } from './keys';

export const useConsent = () =>
  useQuery({ queryKey: queryKeys.consent, queryFn: fetchConsent, staleTime: Infinity });
