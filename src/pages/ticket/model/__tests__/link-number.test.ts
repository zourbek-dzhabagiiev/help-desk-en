import { describe, expect, it } from 'vitest';
import { ticketNumberQuery } from '../link-number';

describe('ticket number for linking', () => {
  it('short input is padded with the year and zeros', () => {
    expect(ticketNumberQuery('12', 2026)).toBe('2026-00012');
    expect(ticketNumberQuery(' 7 ', 2026)).toBe('2026-00007');
  });
  it('a full number stays as is', () => {
    expect(ticketNumberQuery(' 2025-00123 ', 2026)).toBe('2025-00123');
  });
});
