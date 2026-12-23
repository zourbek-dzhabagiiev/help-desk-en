import { useSearchParams } from 'react-router-dom';
import { Icon, Page, StatePanel } from '@/shared/ui';
import { reportQuery } from '../model/report-period';
import { useReports } from '../api/reports';
import { useRefs } from '@/entities/ticket';
import { parsePeriod, periodSub } from '../model/period';
import { ReportsView } from './ReportsView';

export function ReportsScreen() {
  const [params] = useSearchParams();
  const period = parsePeriod(params.get('p'));
  const reports = useReports(reportQuery(period));
  const refs = useRefs();

  if (reports.data)
    return (
      <ReportsView
        period={period}
        reports={reports.data}
        categories={refs.data?.categories ?? []}
      />
    );

  const failed = reports.isError;
  return (
    <Page title="Reports" sub={periodSub(period)}>
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Couldn’t load reports' : 'Calculating reports…'}
        text={failed ? 'Check your connection and try again.' : 'This will take a few seconds.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void reports.refetch()}>
            <Icon name="refresh-cw" />
            Retry
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
