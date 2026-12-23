import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { downloadAttachment, queryKeys } from '@/shared/api';

/* A file is downloaded with a token, so <img src> with the API URL won’t do: we get a blob and
   cache its local URL. Attachment contents never change, so they are not reloaded;
   the URL lives until the tab is closed. */
const attachmentUrlOptions = (downloadUrl: string) =>
  queryOptions({
    queryKey: queryKeys.attachment(downloadUrl),
    queryFn: async () => URL.createObjectURL(await downloadAttachment(downloadUrl)),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

export const useAttachmentUrl = (downloadUrl: string, enabled: boolean) =>
  useQuery({ ...attachmentUrlOptions(downloadUrl), enabled });

/* The file’s local URL on click: from the cache or with a download */
export function useLoadAttachment() {
  const qc = useQueryClient();
  return (downloadUrl: string) => qc.fetchQuery(attachmentUrlOptions(downloadUrl));
}
