import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchLocations } from '@/shared/api/endpoints/refs';
import { useIsSignedIn } from '@/shared/auth/use-session';
import { queryKeys } from '@/shared/api/query-keys';
import { mapRefs, type Refs } from '../model/refs';
import { STALE } from '@/shared/api/timing';

/* Категории и помещения: меняются редко */
export function useRefs() {
  const signedIn = useIsSignedIn();
  return useQuery({
    queryKey: queryKeys.refs,
    queryFn: async (): Promise<Refs> => {
      const [cats, locs] = await Promise.all([fetchCategories(), fetchLocations()]);
      return mapRefs(cats, locs);
    },
    enabled: signedIn,
    staleTime: STALE.refs,
  });
}
