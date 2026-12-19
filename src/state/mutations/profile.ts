import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ProfilePatchBody } from '@/api/bodies';
import { patchMe } from '@/api/endpoints/auth';
import { mapMe } from '@/domain/mappers';
import type { Me } from '@/domain/types';
import { useSession } from '../use-session';
import { queryKeys } from '../queries/keys';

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
