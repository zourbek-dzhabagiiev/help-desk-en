import { STATUS, type Status } from '@/domain/constants/statuses';

export function StatusChip({ status }: { status: Status }) {
  return <span className={`st st-${status}`}>{STATUS[status]}</span>;
}
