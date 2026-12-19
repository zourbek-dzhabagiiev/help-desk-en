import { Field } from '@/components/Field';
import type { NotificationPrefs } from '@/domain/types';
import type { QuietError } from './notify-form';

interface QuietFieldsetProps {
  prefs: NotificationPrefs;
  problem: QuietError | null;
  onChange: (prefs: NotificationPrefs) => void;
}

export function QuietFieldset({ prefs, problem, onChange }: QuietFieldsetProps) {
  return (
    <fieldset style={{ display: 'grid', gap: 10 }}>
      <legend className="flabel">Тихий режим</legend>
      <label className="switch">
        <input
          type="checkbox"
          checked={prefs.quiet}
          onChange={e => onChange({ ...prefs, quiet: e.target.checked })}
        />
        Не присылать письма ночью
      </label>
      <div className="row-flex">
        {(['qs', 'qe'] as const).map(key => (
          <Field
            key={key}
            label={key === 'qs' ? 'С' : 'До'}
            error={problem?.field === key ? problem.text : undefined}
          >
            {control => (
              <input
                {...control}
                className="inp"
                type="time"
                style={{ width: 140 }}
                disabled={!prefs.quiet}
                value={prefs[key]}
                onChange={e => onChange({ ...prefs, [key]: e.target.value })}
              />
            )}
          </Field>
        ))}
      </div>
      <p className="hint">
        Уведомления в приложении приходят всегда, тихий режим касается только писем.
      </p>
    </fieldset>
  );
}
