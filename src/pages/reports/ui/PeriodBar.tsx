import { useNavigate } from 'react-router-dom';
import { BusyButton, Icon, Segmented, type SegmentOption } from '@/shared/ui';
import { REPORT_PERIODS, type ReportPeriod } from '../model/report-period';
import { PERIOD_LABEL } from '../model/period';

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
        label="Period"
        flip="seg-period"
        options={OPTIONS}
        value={period}
        onChange={p => navigate(`/reports?p=${p}`, { replace: true })}
      />
      <BusyButton
        className="btn ml-auto"
        busy={exporting}
        busyLabel="Preparing file…"
        onClick={onExport}
      >
        <Icon name="download" />
        Download CSV
      </BusyButton>
    </div>
  );
}
