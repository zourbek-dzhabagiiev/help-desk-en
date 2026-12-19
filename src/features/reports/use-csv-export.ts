import { useState } from 'react';
import { fetchReportsCsv } from '@/api/endpoints/reports';
import { useFailToast } from '@/components/use-fail-toast';
import { useToast } from '@/components/toast-context';
import type { ReportPeriodQuery } from '@/domain/types';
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
