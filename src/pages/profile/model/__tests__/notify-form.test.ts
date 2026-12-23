import { describe, expect, it } from 'vitest';
import { NOTIFICATION_TYPE } from '@/shared/config';
import type { NotificationPrefs } from '@/shared/api';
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
  it('a disabled type is added to the disabled list', () => {
    expect(setTypeEnabled(prefs(), 'sla_breached', false).off).toEqual(['sla_breached']);
  });

  it('an enabled type is removed from the list, the rest stay', () => {
    const before = prefs({ off: ['sla_breached', 'file_added'] });
    expect(setTypeEnabled(before, 'sla_breached', true).off).toEqual(['file_added']);
  });

  it('disabling again doesn’t duplicate the type', () => {
    const before = prefs({ off: ['file_added'] });
    expect(setTypeEnabled(before, 'file_added', false).off).toEqual(['file_added']);
  });
});

describe('quietError', () => {
  it('time isn’t checked without quiet hours', () => {
    expect(quietError(prefs({ qs: '', qe: '' }))).toBeNull();
  });

  it('asks for the missing time, starting with the start', () => {
    expect(quietError(prefs({ quiet: true, qs: '', qe: '' }))?.field).toBe('qs');
    expect(quietError(prefs({ quiet: true, qe: '' }))?.field).toBe('qe');
  });

  it('a complete range is fine', () => {
    expect(quietError(prefs({ quiet: true }))).toBeNull();
  });
});

describe('setting groups', () => {
  it('contain every notification type exactly once', () => {
    const all = NOTIFY_GROUPS.flatMap(g => g.types).sort();
    expect(all).toEqual(Object.keys(NOTIFICATION_TYPE).sort());
  });
});

describe('nameError', () => {
  it('an empty name and spaces are errors', () => {
    expect(nameError('  ')).not.toBe('');
    expect(nameError('Anna')).toBe('');
  });
});
