import { describe, expect, it } from 'vitest';
import { parseTicketId } from '../parse-id';

describe('номер заявки из адреса', () => {
  it('число превращается в id', () => {
    expect(parseTicketId('42')).toBe(42);
  });
  it.each([undefined, '', '0', 'abc', '12abc', '-3', '1.5', '99999999999999999999'])(
    'не заявка: %s',
    raw => {
      expect(parseTicketId(raw)).toBeNull();
    },
  );
});
