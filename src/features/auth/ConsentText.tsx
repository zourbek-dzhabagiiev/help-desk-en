import { useQuery } from '@tanstack/react-query';
import { fetchConsent } from '@/api/endpoints/auth';
import { isApiError } from '@/api/errors';
import type { ConsentDto } from '@/api/dto';

const describe = (c: ConsentDto) => `Версия ${String(c.version)}. ${String(c.body)}`;

/* Запрос уходит при первом раскрытии: компонент монтируется, только когда текст открыт */
export function ConsentText({ id }: { id: string }) {
  const { data, error } = useQuery({
    queryKey: ['consent'],
    queryFn: fetchConsent,
    staleTime: Infinity,
  });
  let text = 'Загружаем…';
  if (error) text = isApiError(error) ? error.text : 'Не удалось загрузить текст согласия.';
  else if (data) text = describe(data);
  return (
    <p className="small muted" id={id}>
      {text}
    </p>
  );
}
