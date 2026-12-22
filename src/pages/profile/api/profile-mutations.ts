import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type ProfilePatchBody, patchMe, queryKeys } from '@/shared/api';
import { mapMe, type Me, useSession } from '@/shared/auth';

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
