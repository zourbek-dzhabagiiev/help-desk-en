import { useEffect, type ReactNode } from 'react';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { ThemeToggle } from '@/shared/ui/ThemeToggle';
import { Icon } from '@/shared/ui/Icon';

const POINTS = [
  { icon: 'send', text: 'Заявка за минуту — с фото и точным местом' },
  { icon: 'clock', text: 'Статус и сроки всегда перед глазами' },
  { icon: 'star', text: 'Готовую работу принимаете и оцениваете вы' },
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
          Служба <span>кампуса</span>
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
