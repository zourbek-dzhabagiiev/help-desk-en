import { describe, expect, it } from 'vitest';
import { parseTicketId } from '../parse-id';

describe('ticket number from the URL', () => {
  it('a number becomes an id', () => {
    expect(parseTicketId('42')).toBe(42);
  });
  it.each([undefined, '', '0', 'abc', '12abc', '-3', '1.5', '99999999999999999999'])(
    'not a ticket: %s',
    raw => {
      expect(parseTicketId(raw)).toBeNull();
    },
  );
});
