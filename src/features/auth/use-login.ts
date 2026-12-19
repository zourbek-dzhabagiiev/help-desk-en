import { useState } from 'react';
import { useToast } from '@/components/toast-context';
import { useSession } from '@/state/use-session';
import { loginErrorText, welcomeText } from './messages';

interface LoginState {
  busy: boolean;
  error: string;
  signIn: (email: string, password: string) => Promise<void>;
}

/* После успеха экран входа размонтируется (PublicGate уводит на главную), поэтому busy не сбрасываем */
export function useLogin(): LoginState {
  const { login } = useSession();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async (email: string, password: string) => {
    setBusy(true);
    setError('');
    try {
      toast(welcomeText(await login(email, password)));
    } catch (e) {
      setBusy(false);
      setError(loginErrorText(e));
    }
  };

  return { busy, error, signIn };
}
