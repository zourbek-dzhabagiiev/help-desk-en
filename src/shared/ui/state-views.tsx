import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import type { IconName } from './icon-names';
import { Page } from './page/Page';

interface StatePanelProps {
  icon: IconName;
  title: string;
  text: ReactNode;
  alert?: boolean;
  children?: ReactNode;
}

export function StatePanel({ icon, title, text, alert, children }: StatePanelProps) {
  return (
    <section className="panel state" role={alert ? 'alert' : undefined}>
      <Icon name={icon} size="l" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </section>
  );
}

export function NotFound({
  text = 'There’s no such page. The link may be out of date or mistyped.',
}: {
  text?: string;
}) {
  return (
    <Page title="Not found">
      <StatePanel icon="search" title="Page not found" text={text}>
        <div className="row-flex">
          <Link className="btn pri" to="/">
            Go to overview
          </Link>
          <Link className="btn" to="/tickets">
            Go to tickets
          </Link>
        </div>
      </StatePanel>
    </Page>
  );
}
