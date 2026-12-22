import { isApiError } from '@/shared/api/errors';
import type { ConsentDto } from '@/shared/api/dto';
import { useConsent } from '@/state/queries/consent';

const describe = (c: ConsentDto) => `Версия ${String(c.version)}. ${String(c.body)}`;

/* Запрос уходит при первом раскрытии: компонент монтируется, только когда текст открыт */
export function ConsentText({ id }: { id: string }) {
  const { data, error } = useConsent();
  let text = 'Загружаем…';
  if (error) text = isApiError(error) ? error.text : 'Не удалось загрузить текст согласия.';
  else if (data) text = describe(data);
  return (
    <p className="small muted" id={id}>
      {text}
    </p>
  );
}
