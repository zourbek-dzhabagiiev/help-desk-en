import { BrandLogo } from '@/shared/ui/BrandLogo';

/* Пока проверяем сохранённый вход, показываем заставку, а не форму входа */
export function BootScreen() {
  return (
    <div className="boot" role="status">
      <BrandLogo />
      <p>Открываем Campus Desk…</p>
    </div>
  );
}
