import { Segmented } from '@/shared/ui';
import {
  useUiPrefs,
  BACKGROUNDS,
  type BuiltInBackground,
  type Motion,
  type Theme,
} from '@/shared/lib/ui-prefs';

const base = import.meta.env.BASE_URL;

function BackgroundPicker() {
  const { prefs, setBackground } = useUiPrefs();
  return (
    <fieldset>
      <legend className="flabel">Background</legend>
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
                key === 'none'
                  ? undefined
                  : { backgroundImage: `url(${base}assets/bg/${key}.webp)` }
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
    <section className="panel pad grid-18" aria-labelledby="lookH">
      <h2 id="lookH" className="fs-15-5">
        Appearance
      </h2>
      <div className="row-flex look-row">
        <fieldset>
          <legend className="flabel">Theme</legend>
          <Segmented<Theme>
            name="theme"
            label="Theme"
            flip="seg-theme"
            value={prefs.theme}
            onChange={setTheme}
            options={[
              { value: 'dark', label: 'Dark theme', icon: 'moon', iconOnly: true },
              { value: 'light', label: 'Light theme', icon: 'sun', iconOnly: true },
            ]}
          />
        </fieldset>
        <fieldset>
          <legend className="flabel">Animations and background motion</legend>
          <Segmented<Motion>
            name="motion"
            label="Animations and background motion"
            flip="seg-motion"
            value={prefs.motion}
            onChange={m => setMotion(m === 'on')}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </fieldset>
      </div>
      <BackgroundPicker />
    </section>
  );
}
