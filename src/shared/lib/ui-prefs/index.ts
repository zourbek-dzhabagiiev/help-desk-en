export { UiPrefsContext, type UiPrefsValue, useUiPrefs } from './ui-prefs-context';
export {
  paintBackground,
  paintGlass,
  paintMotion,
  paintTheme,
  resetCustomBackground,
} from './ui-prefs-dom';
export {
  type Background,
  backgroundFromQuery,
  BACKGROUNDS,
  type BuiltInBackground,
  CUSTOM_PHOTO_KEY,
  type DraftValue,
  loadPrefs,
  type Motion,
  savePrefs,
  type Theme,
  type UiPrefs,
} from './ui-prefs-storage';
