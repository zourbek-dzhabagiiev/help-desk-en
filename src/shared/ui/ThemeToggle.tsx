import { Icon } from './Icon';
import { centerOf } from '@/shared/lib/motion/reveal';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';

export function ThemeToggle() {
  const { prefs, toggleTheme } = useUiPrefs();
  const light = prefs.theme === 'light';
  const label = light ? 'Тёмная тема' : 'Светлая тема';
  return (
    <button
      type="button"
      className="ibtn theme-toggle"
      aria-label={label}
      title={label}
      onClick={e => toggleTheme(centerOf(e.currentTarget))}
    >
      <Icon name={light ? 'moon' : 'sun'} />
    </button>
  );
}
