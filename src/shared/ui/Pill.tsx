import { useFlip } from '@/shared/lib/hooks/use-flip';

/* «Пилюля» выбранного пункта. Имя связывает её старое и новое место: при смене пункта она перетекает */
export function Pill({ name }: { name: string }) {
  const ref = useFlip<HTMLSpanElement>(name);
  return <span ref={ref} className="pill" aria-hidden="true" />;
}
