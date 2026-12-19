import type { ReportsDto } from '@/api/dto';
import type { Reports } from '@/domain/types';

export const mapReports = (d: ReportsDto): Reports => ({
  summary: d.summary,
  sla: d.sla,
  cats: d.categories,
  locs: d.locations,
  execs: d.executors,
});
