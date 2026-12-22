import { useQuery } from '@tanstack/react-query';
import { fetchConsent, queryKeys } from '@/shared/api';

export const useConsent = () =>
  useQuery({ queryKey: queryKeys.consent, queryFn: fetchConsent, staleTime: Infinity });
