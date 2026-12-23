import type { CSSProperties } from 'react';
import { useFlip } from '@/shared/lib/hooks';
import { Icon } from './Icon';
import type { IconName } from './icon-names';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
  /* Icon only: the label stays for screen readers and the tooltip */
  iconOnly?: boolean;
}

interface SegmentedProps<T extends string> {
  name: string;
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /* Name of the “lens” that flows between options */
  flip?: string;
}

/* A radio-button switch: arrows and focus work natively */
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
