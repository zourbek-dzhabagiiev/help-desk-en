import { useCountUp } from '@/hooks/use-count-up';

export function CountUp({ value }: { value: number | string }) {
  return <>{useCountUp(value)}</>;
}
