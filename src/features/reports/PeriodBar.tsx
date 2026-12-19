import { useNavigate } from 'react-router-dom';
import { BusyButton } from '@/components/BusyButton';
import { Icon } from '@/components/Icon';
import { Segmented, type SegmentOption } from '@/components/Segmented';
import { REPORT_PERIODS, type ReportPeriod } from '@/state/queries/report-period';
import { PERIOD_LABEL } from './period';

const OPTIONS: readonly SegmentOption<ReportPeriod>[] = REPORT_PERIODS.map(value => ({
  value,
  label: PERIOD_LABEL[value],
}));

interface PeriodBarProps {
  period: ReportPeriod;
  exporting: boolean;
  onExport: () => void;
}

export function PeriodBar({ period, exporting, onExport }: PeriodBarProps) {
  const navigate = useNavigate();
  return (
    <div className="row-flex">
      <Segmented
        name="report-period"
        label="Период"
        flip="seg-period"
        options={OPTIONS}
        value={period}
        onChange={p => navigate(`/reports?p=${p}`, { replace: true })}
      />
      <BusyButton
        className="btn"
        style={{ marginLeft: 'auto' }}
        busy={exporting}
        busyLabel="Готовим файл…"
        onClick={onExport}
      >
        <Icon name="download" />
        Скачать CSV
      </BusyButton>
    </div>
  );
}
