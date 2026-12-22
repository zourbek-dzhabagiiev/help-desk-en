import { useCountUp } from '@/shared/lib/hooks/use-count-up';

export function CountUp({ value }: { value: number | string }) {
  return <>{useCountUp(value)}</>;
}
