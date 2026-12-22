import { useState, type FormEvent } from 'react';
import { BusyButton } from '@/shared/ui/BusyButton';
import { useToast } from '@/shared/ui/toast-context';
import { useFailToast } from '@/shared/ui/use-fail-toast';
import type { NotificationPrefs } from '@/shared/api/notifications/notification';
import { useSaveNotificationPrefs } from '@/shared/api/notifications/mutations';
import { NOTIFY_GROUPS, quietError, setTypeEnabled, typeLabel } from '../model/notify-form';
import { QuietFieldset } from './QuietFieldset';

interface TypeGroupsProps {
  prefs: NotificationPrefs;
  onChange: (prefs: NotificationPrefs) => void;
}

function TypeGroups({ prefs, onChange }: TypeGroupsProps) {
  return NOTIFY_GROUPS.map(group => (
    <fieldset key={group.title} className="grid-8" disabled={!prefs.email}>
      <legend className="flabel">{group.title}</legend>
      {group.types.map(type => (
        <label key={type} className="check">
          <input
            type="checkbox"
            checked={!prefs.off.includes(type)}
            onChange={e => onChange(setTypeEnabled(prefs, type, e.target.checked))}
          />
          {typeLabel(type)}
        </label>
      ))}
    </fieldset>
  ));
}

export function NotifyForm({ initial }: { initial: NotificationPrefs }) {
  const toast = useToast();
  const failToast = useFailToast();
  const save = useSaveNotificationPrefs();
  const [prefs, setPrefs] = useState(initial);
  const [attempted, setAttempted] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (quietError(prefs)) return;
    save.mutate(prefs, {
      onSuccess: () => toast('Настройки уведомлений сохранены'),
      onError: failToast,
    });
  };

  return (
    <form className="grid-14" noValidate onSubmit={submit}>
      <label className="switch">
        <input
          type="checkbox"
          checked={prefs.email}
          onChange={e => setPrefs({ ...prefs, email: e.target.checked })}
        />
        Присылать письма о заявках
      </label>
      <TypeGroups prefs={prefs} onChange={setPrefs} />
      <QuietFieldset
        prefs={prefs}
        problem={attempted ? quietError(prefs) : null}
        onChange={setPrefs}
      />
      <div>
        <BusyButton type="submit" className="btn" busy={save.isPending}>
          Сохранить настройки
        </BusyButton>
      </div>
    </form>
  );
}
