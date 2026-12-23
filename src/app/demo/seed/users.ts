import { type Role, type UserStatus, DEMO_ACCOUNTS } from '@/shared/config';
import type { DbUser } from '../db';

type Row = [email: string, name: string, roles: Role[], status?: UserStatus];

const [hannah, ben, james] = DEMO_ACCOUNTS;

const ROWS: Row[] = [
  [hannah.email, hannah.name, ['employee']],
  [ben.email, ben.name, ['employee', 'executor']],
  [james.email, james.name, ['employee', 'admin']],
  ['adam@campus.example', 'Adam Reed', ['employee', 'executor']],
  ['maria@campus.example', 'Maria Lopez', ['employee', 'executor']],
  ['amy@campus.example', 'Amy Chen', ['employee']],
  ['newcomer@campus.example', 'Ian Foster', ['employee'], 'pending_approval'],
  ['blocked@campus.example', 'Ryan Novak', ['employee'], 'blocked'],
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
    phone: `+1 555 010-00${String(i + 1).padStart(2, '0')}`,
    roles: [...roles],
    status,
    prefs: defaultPrefs(),
  }));
