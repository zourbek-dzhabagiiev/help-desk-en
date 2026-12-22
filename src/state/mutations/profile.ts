import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ProfilePatchBody } from '@/shared/api/bodies';
import { patchMe } from '@/shared/api/endpoints/auth';
import { mapMe } from '@/shared/auth/map-me';
import type { Me } from '@/shared/auth/user';
import { useSession } from '@/shared/auth/use-session';
import { queryKeys } from '@/shared/api/query-keys';

/* Сохраняет имя и телефон; новый профиль сразу попадает в сессию (шапка, меню) */
export function useSaveProfile() {
  const qc = useQueryClient();
  const { updateMe } = useSession();
  return useMutation({
    mutationFn: async (body: ProfilePatchBody): Promise<Me> => mapMe(await patchMe(body)),
    onSuccess: me => {
      updateMe(me);
      void qc.invalidateQueries({ queryKey: queryKeys.directory });
    },
  });
}
