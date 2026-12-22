import { useState } from 'react';
import { fetchReportsCsv } from '@/shared/api/endpoints/reports';
import { useFailToast } from '@/shared/ui/use-fail-toast';
import { useToast } from '@/shared/ui/toast-context';
import type { ReportPeriodQuery } from '@/shared/api/reports-model';
import { csvFileName, saveBlob } from './csv';

export function useCsvExport(query: ReportPeriodQuery) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const failToast = useFailToast();

  const run = async () => {
    setBusy(true);
    try {
      saveBlob(await fetchReportsCsv(query), csvFileName(new Date()));
      toast('Файл CSV скачан');
    } catch (error) {
      failToast(error);
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
