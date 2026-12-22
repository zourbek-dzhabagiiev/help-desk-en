import type { ReportsDto } from '@/shared/api/dto';
import type { Reports } from '@/shared/api/reports-model';

export const mapReports = (d: ReportsDto): Reports => ({
  summary: d.summary,
  sla: d.sla,
  cats: d.categories,
  locs: d.locations,
  execs: d.executors,
});
