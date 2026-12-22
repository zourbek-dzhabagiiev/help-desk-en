import type { CSSProperties } from 'react';
import { useFlip } from '@/shared/lib/hooks/use-flip';
import { Icon } from './Icon';
import type { IconName } from './icon-names';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
  /* Только значок: подпись остаётся для читалок экрана и всплывающей подсказки */
  iconOnly?: boolean;
}

interface SegmentedProps<T extends string> {
  name: string;
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /* Имя «линзы» для плавного перетекания между вариантами */
  flip?: string;
}

/* Переключатель на радиокнопках: стрелки и фокус работают средствами браузера */
export function Segmented<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  flip,
}: SegmentedProps<T>) {
  const lens = useFlip<HTMLSpanElement>(flip);
  const selected = Math.max(
    0,
    options.findIndex(o => o.value === value),
  );
  const vars = { '--n': options.length, '--i': selected } as CSSProperties;
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={vars}>
      <span ref={lens} className="lens" />
      {options.map(option => (
        <label key={option.value} title={option.iconOnly ? option.label : undefined}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.icon && <Icon name={option.icon} />}
          <span className={option.iconOnly ? 'sr-only' : undefined}>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
