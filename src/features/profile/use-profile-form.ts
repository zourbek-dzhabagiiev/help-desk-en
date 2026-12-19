import { useState, type FormEvent } from 'react';
import { isApiError } from '@/api/errors';
import { useToast } from '@/components/toast-context';
import { failText } from '@/components/use-fail-toast';
import type { Me } from '@/domain/types';
import { useSaveProfile } from '@/state/mutations/profile';
import { nameError } from './notify-form';

interface Errors {
  name: string;
  phone: string;
}

export function useProfileForm(me: Me) {
  const toast = useToast();
  const save = useSaveProfile();
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone);
  const [errors, setErrors] = useState<Errors>({ name: '', phone: '' });

  const onError = (err: unknown) => {
    const phoneText = isApiError(err) ? err.field('phone') : '';
    if (phoneText) return setErrors({ name: '', phone: phoneText });
    const text = failText(err);
    if (text) toast(text);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing = nameError(name);
    setErrors({ name: missing, phone: '' });
    if (missing) return;
    save.mutate(
      { full_name: name.trim(), phone: phone.trim() },
      { onSuccess: () => toast('Профиль сохранён'), onError },
    );
  };

  return { name, setName, phone, setPhone, errors, submit, busy: save.isPending };
}
