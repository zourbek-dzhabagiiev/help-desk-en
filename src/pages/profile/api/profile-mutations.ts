import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type ProfilePatchBody, patchMe, queryKeys } from '@/shared/api';
import { mapMe, type Me, useSession } from '@/shared/auth';

/* Saves the name and phone; the new profile goes into the session right away (header, menu) */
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
