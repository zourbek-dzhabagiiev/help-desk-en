import { describe, expect, it } from 'vitest';
import { ticketNumberQuery } from '../link-number';

describe('номер заявки для связи', () => {
  it('короткий ввод дополняется годом и нулями', () => {
    expect(ticketNumberQuery('12', 2026)).toBe('2026-00012');
    expect(ticketNumberQuery(' 7 ', 2026)).toBe('2026-00007');
  });
  it('полный номер остаётся как есть', () => {
    expect(ticketNumberQuery(' 2025-00123 ', 2026)).toBe('2025-00123');
  });
});
