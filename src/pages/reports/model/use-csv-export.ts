import { useState } from 'react';
import { fetchReportsCsv, type ReportPeriodQuery } from '@/shared/api';
import { useFailToast, useToast } from '@/shared/ui';
import { csvFileName, saveBlob } from './csv';

export function useCsvExport(query: ReportPeriodQuery) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const failToast = useFailToast();

  const run = async () => {
    setBusy(true);
    try {
      saveBlob(await fetchReportsCsv(query), csvFileName(new Date()));
      toast('CSV file downloaded');
    } catch (error) {
      failToast(error);
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
