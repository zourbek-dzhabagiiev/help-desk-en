import { Segmented } from '@/components/Segmented';
import { useUiPrefs } from '@/state/ui-prefs-context';
import {
  BACKGROUNDS,
  type BuiltInBackground,
  type Motion,
  type Theme,
} from '@/state/ui-prefs-storage';

const base = import.meta.env.BASE_URL;

function BackgroundPicker() {
  const { prefs, setBackground } = useUiPrefs();
  return (
    <fieldset>
      <legend className="flabel">Фон</legend>
      <div className="bgpick">
        {(Object.keys(BACKGROUNDS) as BuiltInBackground[]).map(key => (
          <label key={key}>
            <input
              type="radio"
              name="bg"
              value={key}
              checked={prefs.bg === key}
              onChange={() => setBackground(key)}
            />
            <span
              className="pv"
              style={
                key === 'none' ? undefined : { backgroundImage: `url(${base}assets/bg/${key}.jpg)` }
              }
            />
            {BACKGROUNDS[key]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LookPanel() {
  const { prefs, setTheme, setMotion } = useUiPrefs();
  return (
    <section className="panel pad" aria-labelledby="lookH" style={{ display: 'grid', gap: 18 }}>
      <h2 id="lookH" style={{ fontSize: 15.5 }}>
        Внешний вид
      </h2>
      <div className="row-flex" style={{ gap: '16px 24px', alignItems: 'flex-start' }}>
        <fieldset>
          <legend className="flabel">Тема</legend>
          <Segmented<Theme>
            name="theme"
            label="Тема"
            flip="seg-theme"
            value={prefs.theme}
            onChange={setTheme}
            options={[
              { value: 'dark', label: 'Тёмная тема', icon: 'moon', iconOnly: true },
              { value: 'light', label: 'Светлая тема', icon: 'sun', iconOnly: true },
            ]}
          />
        </fieldset>
        <fieldset>
          <legend className="flabel">Анимации и движение фона</legend>
          <Segmented<Motion>
            name="motion"
            label="Анимации и движение фона"
            flip="seg-motion"
            value={prefs.motion}
            onChange={m => setMotion(m === 'on')}
            options={[
              { value: 'on', label: 'Включены' },
              { value: 'off', label: 'Выключены' },
            ]}
          />
        </fieldset>
      </div>
      <BackgroundPicker />
    </section>
  );
}
