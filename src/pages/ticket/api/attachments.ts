import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { downloadAttachment } from '@/shared/api/endpoints/tickets';
import { queryKeys } from '@/shared/api/query-keys';

/* Файл скачивается с токеном, поэтому <img src> на адрес API не подходит: получаем blob и
   кладём в кэш его локальный адрес. Содержимое вложения не меняется, повторно не грузим;
   адрес живёт до закрытия вкладки. */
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

/* Локальный адрес файла по клику: из кэша или с загрузкой */
export function useLoadAttachment() {
  const qc = useQueryClient();
  return (downloadUrl: string) => qc.fetchQuery(attachmentUrlOptions(downloadUrl));
}
