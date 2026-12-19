import { Page } from '@/layout/Page';
import { StatePanel } from '@/layout/states';
import type { Crumb } from '@/layout/page-meta';

interface ScreenStubProps {
  title: string;
  crumbs?: readonly Crumb[];
}

/* Заглушка до того, как экран будет перенесён: проверяет оболочку, маршруты и права */
export function ScreenStub({ title, crumbs }: ScreenStubProps) {
  return (
    <Page title={title} crumbs={crumbs}>
      <StatePanel icon="clock" title={title} text="Экран ещё переносится на новую версию." />
    </Page>
  );
}
