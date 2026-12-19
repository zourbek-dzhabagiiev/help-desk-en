import { pickApiBase } from '@/api/base-url';

export { API_KEY, AUTH_KEY } from '@/api/base-url';

export const API_BASE = pickApiBase(location, localStorage);

/* Тестовые учётные записи стенда (seed_demo бэкенда) для кнопки «Демо-вход».
   На боевом сервере список нужно очистить. */
export const DEMO_PASSWORD = 'demo-password';
export const DEMO_ACCOUNTS = [
  { email: 'hadi@campus.ru', name: 'Хади Хамхоева', role: 'Заявитель' },
  { email: 'bers@campus.ru', name: 'Берс Барахоев', role: 'Исполнитель' },
  { email: 'jabrail@campus.ru', name: 'Джабраил Темурзиев', role: 'Администратор' },
] as const;
