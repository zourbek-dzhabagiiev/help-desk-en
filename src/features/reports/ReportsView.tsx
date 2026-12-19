import { Panel } from '@/components/Panel';
import type { Category, Reports } from '@/domain/types';
import { Page } from '@/layout/Page';
import { reportQuery, type ReportPeriod } from '@/state/queries/report-period';
import { BarList } from './BarList';
import { ExecutorsTable } from './ExecutorsTable';
import { periodSub } from './period';
import { PeriodBar } from './PeriodBar';
import { categoryRows, locationRows, priorityRows, statusRows } from './rows';
import { StatCard } from './StatCard';
import { summaryCards } from './summary';
import { useCsvExport } from './use-csv-export';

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
      <section
        className="panel pad"
        aria-labelledby="report-how"
        style={{ display: 'grid', gap: 8 }}
      >
        <h2 id="report-how" style={{ fontSize: 15 }}>
          Как считаем
        </h2>
        <p className="small">
          Данные считает сервер по заявкам, созданным за выбранный период. <b>Реакция вовремя</b> —
          исполнителя назначили до срока реакции. <b>Выполнение вовремя</b> — работы завершили до
          срока выполнения.
        </p>
      </section>
    </Page>
  );
}
