import type { ReportsDto, Reports } from '@/shared/api';

export const mapReports = (d: ReportsDto): Reports => ({
  summary: d.summary,
  sla: d.sla,
  cats: d.categories,
  locs: d.locations,
  execs: d.executors,
});
