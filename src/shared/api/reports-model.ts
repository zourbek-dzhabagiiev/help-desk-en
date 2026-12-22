import type { Priority } from '@/shared/config/priority';
import type { Status } from '@/shared/config/statuses';

export interface ReportPeriodQuery {
  date_from?: string;
}

export interface ReportSummary {
  total: number;
  open: number;
  by_status: Partial<Record<Status, number>>;
  by_priority: Partial<Record<Priority, number>>;
  avg_rating: number | null;
  avg_resolution_hours: number | null;
}

export interface SlaBucket {
  total: number;
  on_time: number;
  on_time_percent: number | null;
}

export interface ReportSla {
  reaction: SlaBucket;
  completion: SlaBucket;
}

export interface ReportCategoryRow {
  category: string;
  tickets: number;
  overdue: number;
}

export interface ReportLocationRow {
  location: string;
  tickets: number;
}

export interface ReportExecutorRow {
  full_name: string | null;
  email: string;
  assigned: number;
  in_progress: number;
  closed: number;
  overdue: number;
  avg_rating: number | null;
}

export interface Reports {
  summary: ReportSummary;
  sla: ReportSla;
  cats: ReportCategoryRow[];
  locs: ReportLocationRow[];
  execs: ReportExecutorRow[];
}
