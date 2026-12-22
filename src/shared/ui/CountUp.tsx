import { useCountUp } from '@/shared/lib/hooks';

export function CountUp({ value }: { value: number | string }) {
  return <>{useCountUp(value)}</>;
}
