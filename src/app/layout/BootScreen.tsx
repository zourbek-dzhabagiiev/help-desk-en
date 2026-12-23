import { BrandLogo } from '@/shared/ui';

/* While the saved sign-in is being checked, show a splash screen instead of the sign-in form */
export function BootScreen() {
  return (
    <div className="boot" role="status">
      <BrandLogo />
      <p>Opening Campus Desk…</p>
    </div>
  );
}
