import { useFlip } from '@/shared/lib/hooks';

/* The selected item’s “pill”. The name links its old and new place, so it flows on selection change */
export function Pill({ name }: { name: string }) {
  const ref = useFlip<HTMLSpanElement>(name);
  return <span ref={ref} className="pill" aria-hidden="true" />;
}
