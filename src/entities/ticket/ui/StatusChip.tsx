import { STATUS, type Status } from '@/shared/config/statuses';

export function StatusChip({ status }: { status: Status }) {
  return <span className={`st st-${status}`}>{STATUS[status]}</span>;
}
