export interface DemoAccount {
  email: string;
  name: string;
  role: string;
}

/* Тестовые учётные записи стенда для кнопок «Демо-вход». Только в `npm run dev`:
   в сборке `import.meta.env.DEV` — константа false, и массив с почтами вырезается из бандла. */
export const DEMO_PASSWORD = import.meta.env.DEV ? 'demo-password' : '';
export const DEMO_ACCOUNTS: readonly DemoAccount[] = import.meta.env.DEV
  ? [
      { email: 'hadi@campus.ru', name: 'Хади Хамхоева', role: 'Заявитель' },
      { email: 'bers@campus.ru', name: 'Берс Барахоев', role: 'Исполнитель' },
      { email: 'jabrail@campus.ru', name: 'Джабраил Темурзиев', role: 'Администратор' },
    ]
  : [];
