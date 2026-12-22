import type { ReactNode } from 'react';
import { usePageMeta, type PageMeta } from './page-meta';

interface PageProps extends PageMeta {
  sub?: ReactNode;
  /* Кнопки справа от заголовка */
  action?: ReactNode;
  children?: ReactNode;
}

/* Оболочка экрана: сообщает шапке заголовок и крошки и рисует заголовок страницы */
export function Page({ sub, action, children, ...meta }: PageProps) {
  usePageMeta(meta);
  return (
    <>
      {meta.title || action ? (
        <header className="phead">
          <div className="phead-t">
            <h1>{meta.title}</h1>
            {sub ? <p className="sub">{sub}</p> : null}
          </div>
          {action ? <div className="phead-a">{action}</div> : null}
        </header>
      ) : null}
      {children}
    </>
  );
}
