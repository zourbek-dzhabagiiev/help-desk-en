import { Panel } from '@/shared/ui/Panel';
import type { Category } from '@/entities/ticket/model/ticket';
import type { Reports } from '@/shared/api/reports-model';
import { Page } from '@/shared/ui/page/Page';
import { reportQuery, type ReportPeriod } from '../model/report-period';
import { BarList } from './BarList';
import { ExecutorsTable } from './ExecutorsTable';
import { HowWeCount } from './HowWeCount';
import { periodSub } from '../model/period';
import { PeriodBar } from './PeriodBar';
import { categoryRows, locationRows, priorityRows, statusRows } from '../model/rows';
import { StatCard } from './StatCard';
import { summaryCards } from '../model/summary';
import { useCsvExport } from '../model/use-csv-export';

interface ReportsViewProps {
  period: ReportPeriod;
  reports: Reports;
  categories: readonly Category[];
}

export function ReportsView({ period, reports, categories }: ReportsViewProps) {
  const { summary, sla, cats, locs, execs } = reports;
  const csv = useCsvExport(reportQuery(period));
  return (
    <Page title="Отчёты" sub={periodSub(period)}>
      <PeriodBar period={period} exporting={csv.busy} onExport={() => void csv.run()} />
      <div className="kpis">
        {summaryCards(summary, sla).map(card => (
          <StatCard
            key={card.key}
            value={card.value}
            label={card.label}
            detail={card.detail}
            bad={card.bad}
          />
        ))}
      </div>
      <div className="grid g2">
        <Panel title="По статусам">
          <BarList rows={statusRows(summary)} />
        </Panel>
        <Panel title="По срочности">
          <BarList rows={priorityRows(summary)} />
        </Panel>
      </div>
      <div className="grid g2e">
        <Panel title="По категориям">
          <BarList rows={categoryRows(cats)} categories={categories} />
        </Panel>
        <Panel title="Где чаще ломается">
          <BarList rows={locationRows(locs)} />
        </Panel>
      </div>
      <ExecutorsTable rows={execs} />
      <HowWeCount />
    </Page>
  );
}
