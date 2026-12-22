import { useSearchParams } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { Page } from '@/shared/ui/page/Page';
import { StatePanel } from '@/shared/ui/state-views';
import { reportQuery } from '@/state/queries/report-period';
import { useReports } from '@/state/queries/reports';
import { useRefs } from '@/entities/ticket/api/use-refs';
import { parsePeriod, periodSub } from './period';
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
    <Page title="Отчёты" sub={periodSub(period)}>
      <StatePanel
        icon={failed ? 'circle-alert' : 'clock'}
        title={failed ? 'Не получилось загрузить отчёты' : 'Считаем отчёты…'}
        text={failed ? 'Проверьте связь и попробуйте ещё раз.' : 'Это займёт пару секунд.'}
        alert={failed}
      >
        {failed && (
          <button type="button" className="btn pri" onClick={() => void reports.refetch()}>
            <Icon name="refresh-cw" />
            Повторить
          </button>
        )}
      </StatePanel>
    </Page>
  );
}
