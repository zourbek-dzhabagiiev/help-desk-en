import { isApiError, type ConsentDto } from '@/shared/api';
import { useConsent } from '../api/consent';

const describe = (c: ConsentDto) => `Version ${String(c.version)}. ${String(c.body)}`;

/* The request is sent on first expand: the component mounts only while the text is open */
export function ConsentText({ id }: { id: string }) {
  const { data, error } = useConsent();
  let text = 'Loading…';
  if (error) text = isApiError(error) ? error.text : 'Couldn’t load the consent text.';
  else if (data) text = describe(data);
  return (
    <p className="small muted" id={id}>
      {text}
    </p>
  );
}
