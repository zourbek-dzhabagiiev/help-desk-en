import type { ReportsDto, ReportQuery } from '../dto';
import type {
  ReportCategoryRow,
  ReportExecutorRow,
  ReportLocationRow,
  ReportSla,
  ReportSummary,
} from '../reports-model';
import { fetchBlob, request } from '../client';

export async function fetchReports(query: ReportQuery): Promise<ReportsDto> {
  const [summary, sla, categories, locations, executors] = await Promise.all([
    request<ReportSummary>('/reports/summary/', { query }),
    request<ReportSla>('/reports/sla/', { query }),
    request<ReportCategoryRow[]>('/reports/categories/', { query }),
    request<ReportLocationRow[]>('/reports/locations/', { query }),
    request<ReportExecutorRow[]>('/reports/executors/', { query }),
  ]);
  return { summary, sla, categories, locations, executors };
}

export const fetchReportsCsv = (query: ReportQuery) => fetchBlob('/reports/export/', query);
