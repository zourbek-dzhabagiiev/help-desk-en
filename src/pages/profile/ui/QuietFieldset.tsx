import { Field } from '@/shared/ui';
import type { NotificationPrefs } from '@/shared/api';
import type { QuietError } from '../model/notify-form';

interface QuietFieldsetProps {
  prefs: NotificationPrefs;
  problem: QuietError | null;
  onChange: (prefs: NotificationPrefs) => void;
}

export function QuietFieldset({ prefs, problem, onChange }: QuietFieldsetProps) {
  return (
    <fieldset className="grid-10">
      <legend className="flabel">Quiet hours</legend>
      <label className="switch">
        <input
          type="checkbox"
          checked={prefs.quiet}
          onChange={e => onChange({ ...prefs, quiet: e.target.checked })}
        />
        Don’t email me at night
      </label>
      <div className="row-flex">
        {(['qs', 'qe'] as const).map(key => (
          <Field
            key={key}
            label={key === 'qs' ? 'From' : 'To'}
            error={problem?.field === key ? problem.text : undefined}
          >
            {control => (
              <input
                {...control}
                className="inp w-140"
                type="time"

                disabled={!prefs.quiet}
                value={prefs[key]}
                onChange={e => onChange({ ...prefs, [key]: e.target.value })}
              />
            )}
          </Field>
        ))}
      </div>
      <p className="hint">In-app notifications always arrive; quiet hours apply to email only.</p>
    </fieldset>
  );
}
