import { useEffect, type ReactNode } from 'react';
import { BrandLogo, ThemeToggle, Icon } from '@/shared/ui';

const POINTS = [
  { icon: 'send', text: 'A ticket in a minute, with a photo and the exact location' },
  { icon: 'clock', text: 'Status and deadlines always in view' },
  { icon: 'star', text: 'You accept and rate the finished work' },
] as const;

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

export function AuthLayout({ title, children }: AuthLayoutProps) {
  useEffect(() => {
    document.title = `${title} · Campus Desk`;
  }, [title]);

  return (
    <div className="auth">
      <div className="auth-hero">
        <div className="auth-brand">
          <BrandLogo />
          Campus Desk
          <ThemeToggle />
        </div>
        <h1>
          Campus <span>services</span>
        </h1>
        <ul className="auth-points">
          {POINTS.map(p => (
            <li key={p.icon}>
              <Icon name={p.icon} />
              {p.text}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel auth-card form">{children}</div>
    </div>
  );
}
