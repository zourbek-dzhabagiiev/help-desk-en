import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOW, hoursFromNow, makeTicket } from '@/domain/__tests__/factories';
import { dueView } from '../due';

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe('срок в списке', () => {
  it('просроченное выполнение — тревога', () => {
    const v = dueView(makeTicket({ status: 'in_progress', due_at: hoursFromNow(-2) }));
    expect(v).toMatchObject({ tone: 'bad', icon: 'circle-alert' });
    expect(v.text).toMatch(/^Выполнение: просрочено/);
  });
  it('закрытая заявка без подписи срока', () => {
    const v = dueView(makeTicket({ status: 'done' }));
    expect(v).toEqual({ tone: 'calm', icon: 'check', text: 'Ждёт оценки' });
  });
});
