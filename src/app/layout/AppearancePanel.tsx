import type { ToggleEvent } from 'react';
import { Icon, useToast } from '@/shared/ui';
import { saveCustomPhoto } from './custom-photo';
import {
  resetCustomBackground,
  useUiPrefs,
  BACKGROUNDS,
  type BuiltInBackground,
} from '@/shared/lib/ui-prefs';

const PHOTO_ERROR = 'Couldn’t save the photo. Try another image.';

function BackgroundGrid() {
  const { prefs, setBackground } = useUiPrefs();
  return (
    <div className="wall-grid">
      {(Object.keys(BACKGROUNDS) as BuiltInBackground[]).map(key => (
        <button
          key={key}
          type="button"
          aria-pressed={prefs.bg === key}
          onClick={() => setBackground(key)}
        >
          <span
            style={
              key === 'none'
                ? undefined
                : { backgroundImage: `url(${import.meta.env.BASE_URL}assets/bg/${key}.webp)` }
            }
          />
          {BACKGROUNDS[key]}
        </button>
      ))}
    </div>
  );
}

function GlassSlider() {
  const { prefs, setTransparency } = useUiPrefs();
  return (
    <>
      <label htmlFor="glass-range">
        Glass transparency{' '}
        <output id="glass-value" htmlFor="glass-range">
          {prefs.transparency}%
        </output>
      </label>
      <input
        id="glass-range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={prefs.transparency}
        aria-valuetext={`${prefs.transparency}%`}
        onChange={e => setTransparency(e.target.valueAsNumber)}
      />
    </>
  );
}

function PhotoUpload() {
  const { setBackground } = useUiPrefs();
  const toast = useToast();

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      await saveCustomPhoto(file);
      resetCustomBackground();
      setBackground('custom');
    } catch {
      toast(PHOTO_ERROR);
    }
  };

  return (
    <>
      <label className="wall-file">
        Upload your own photo: JPEG, PNG, or WebP up to 15 MB
        <input
          id="wall-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={e => {
            void upload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
    </>
  );
}

/* A popover doesn’t take focus by itself: move it to the slider so keyboard users needn’t hunt for the panel */
function focusOnOpen(e: ToggleEvent<HTMLElement>) {
  if (e.newState === 'open')
    e.currentTarget.querySelector<HTMLElement>('input[type="range"]')?.focus();
}

/* The “Appearance” panel: glass transparency, background, and custom photo. Opened from the profile menu. */
export function AppearancePanel() {
  return (
    <section popover="auto" id="wall" aria-labelledby="wallH" onToggle={focusOnOpen}>
      <div className="wall-h">
        <h2 id="wallH">Appearance</h2>
        <button
          type="button"
          className="ibtn"
          popoverTarget="wall"
          popoverTargetAction="hide"
          aria-label="Close"
        >
          <Icon name="x" />
        </button>
      </div>
      <GlassSlider />
      <h3>Background</h3>
      <BackgroundGrid />
      <PhotoUpload />
    </section>
  );
}
