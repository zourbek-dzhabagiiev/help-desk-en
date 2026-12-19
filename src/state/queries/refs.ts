import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchLocations } from '@/api/endpoints/refs';
import { useIsSignedIn } from '../use-session';
import { queryKeys } from './keys';
import { mapRefs, type Refs } from './refs-data';
import { STALE } from './timing';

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
