import { describe, expect, it } from 'vitest';
import { csvFileName } from '../csv';

describe('CSV export', () => {
  it('the file name is the UTC date', () => {
    expect(csvFileName(new Date('2026-12-19T23:30:00Z'))).toBe('zayavki-2026-12-19.csv');
    expect(csvFileName(new Date('2026-01-05T00:00:00Z'))).toBe('zayavki-2026-01-05.csv');
  });
});
