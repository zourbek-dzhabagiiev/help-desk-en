import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchLocations, queryKeys, STALE } from '@/shared/api';
import { useIsSignedIn } from '@/shared/auth';
import { mapRefs, type Refs } from '../model/refs';

/* Categories and rooms rarely change */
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
