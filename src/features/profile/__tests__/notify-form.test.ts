import { describe, expect, it } from 'vitest';
import { NOTIFICATION_TYPE } from '@/shared/config/notifications';
import type { NotificationPrefs } from '@/shared/api/notifications/notification';
import { NOTIFY_GROUPS, nameError, quietError, setTypeEnabled } from '../notify-form';

const prefs = (over: Partial<NotificationPrefs> = {}): NotificationPrefs => ({
  email: true,
  off: [],
  quiet: false,
  qs: '22:00',
  qe: '08:00',
  ...over,
});

describe('setTypeEnabled', () => {
  it('выключенный тип попадает в список отключённых', () => {
    expect(setTypeEnabled(prefs(), 'sla_breached', false).off).toEqual(['sla_breached']);
  });

  it('включённый тип убирается из списка, остальные остаются', () => {
    const before = prefs({ off: ['sla_breached', 'file_added'] });
    expect(setTypeEnabled(before, 'sla_breached', true).off).toEqual(['file_added']);
  });

  it('повторное выключение не дублирует тип', () => {
    const before = prefs({ off: ['file_added'] });
    expect(setTypeEnabled(before, 'file_added', false).off).toEqual(['file_added']);
  });
});

describe('quietError', () => {
  it('без тихого режима время не проверяется', () => {
    expect(quietError(prefs({ qs: '', qe: '' }))).toBeNull();
  });

  it('просит недостающее время, начиная с начала', () => {
    expect(quietError(prefs({ quiet: true, qs: '', qe: '' }))?.field).toBe('qs');
    expect(quietError(prefs({ quiet: true, qe: '' }))?.field).toBe('qe');
  });

  it('полный промежуток подходит', () => {
    expect(quietError(prefs({ quiet: true }))).toBeNull();
  });
});

describe('группы настроек', () => {
  it('содержат каждый тип уведомления ровно один раз', () => {
    const all = NOTIFY_GROUPS.flatMap(g => g.types).sort();
    expect(all).toEqual(Object.keys(NOTIFICATION_TYPE).sort());
  });
});

describe('nameError', () => {
  it('пустое имя и пробелы — ошибка', () => {
    expect(nameError('  ')).not.toBe('');
    expect(nameError('Анна')).toBe('');
  });
});
