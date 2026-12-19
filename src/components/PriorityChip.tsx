import { PRIORITY, type Priority } from '@/domain/constants/priority';
import { BAR_SIZE, priorityBars } from './priority-bars';

export function PriorityChip({ priority }: { priority: Priority }) {
  const { l, lvl } = PRIORITY[priority];
  return (
    <span className={`pr pr-${priority}`}>
      <svg viewBox={BAR_SIZE.viewBox} aria-hidden="true">
        {priorityBars(lvl).map(bar => (
          <rect
            key={bar.x}
            x={bar.x}
            y={bar.y}
            width={BAR_SIZE.width}
            height={bar.height}
            rx="1"
            fill="currentColor"
            opacity={bar.lit ? 1 : 0.25}
          />
        ))}
      </svg>
      {l}
    </span>
  );
}
