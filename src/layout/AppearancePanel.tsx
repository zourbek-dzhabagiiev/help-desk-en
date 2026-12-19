import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { saveCustomPhoto } from '@/state/custom-photo';
import { resetCustomBackground } from '@/state/ui-prefs-dom';
import { useUiPrefs } from '@/state/ui-prefs-context';
import { BACKGROUNDS, type BuiltInBackground } from '@/state/ui-prefs-storage';

const PHOTO_ERROR = 'Не удалось сохранить фото. Попробуйте другое изображение.';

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
                : { backgroundImage: `url(${import.meta.env.BASE_URL}assets/bg/${key}.jpg)` }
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
        Прозрачность стекла{' '}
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
  const [error, setError] = useState('');

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      await saveCustomPhoto(file);
      resetCustomBackground();
      setBackground('custom');
      setError('');
    } catch {
      setError(PHOTO_ERROR);
    }
  };

  return (
    <>
      <label className="wall-file">
        Загрузить своё фото — JPEG, PNG или WebP до 15 МБ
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
      <p className="err" role="alert">
        {error}
      </p>
    </>
  );
}

/* Окно «Оформление»: прозрачность стекла, фон и своё фото. Открывается из меню профиля. */
export function AppearancePanel() {
  return (
    <section popover="auto" id="wall" aria-labelledby="wallH">
      <div className="wall-h">
        <h2 id="wallH">Оформление</h2>
        <button
          type="button"
          className="ibtn"
          popoverTarget="wall"
          popoverTargetAction="hide"
          aria-label="Закрыть"
        >
          <Icon name="x" />
        </button>
      </div>
      <GlassSlider />
      <h3>Фон</h3>
      <BackgroundGrid />
      <PhotoUpload />
    </section>
  );
}
