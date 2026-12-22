import type { Role, UserStatus } from '@/shared/config/roles';
import { DEMO_ACCOUNTS } from '@/shared/config/demo-accounts';
import type { DbUser } from '../db';

type Row = [email: string, name: string, roles: Role[], status?: UserStatus];

const [hadi, bers, jabrail] = DEMO_ACCOUNTS;

const ROWS: Row[] = [
  [hadi.email, hadi.name, ['employee']],
  [bers.email, bers.name, ['employee', 'executor']],
  [jabrail.email, jabrail.name, ['employee', 'admin']],
  ['adam@campus.ru', 'Адам Плиев', ['employee', 'executor']],
  ['madina@campus.ru', 'Мадина Оздоева', ['employee', 'executor']],
  ['amina@campus.ru', 'Амина Евлоева', ['employee']],
  ['newcomer@campus.ru', 'Ислам Цуров', ['employee'], 'pending_approval'],
  ['blocked@campus.ru', 'Руслан Мальсагов', ['employee'], 'blocked'],
];

export const defaultPrefs = () => ({
  email: true,
  email_disabled_types: [],
  quiet_mode: false,
  quiet_start: null,
  quiet_end: null,
});

export const seedUsers = (): DbUser[] =>
  ROWS.map(([email, full_name, roles, status = 'active'], i) => ({
    id: i + 1,
    email,
    full_name,
    phone: `+7 900 000-00-${String(i + 1).padStart(2, '0')}`,
    roles: [...roles],
    status,
    prefs: defaultPrefs(),
  }));
