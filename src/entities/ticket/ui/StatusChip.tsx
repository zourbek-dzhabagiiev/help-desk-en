import { STATUS, type Status } from '@/shared/config';

export function StatusChip({ status }: { status: Status }) {
  return <span className={`st st-${status}`}>{STATUS[status]}</span>;
}
