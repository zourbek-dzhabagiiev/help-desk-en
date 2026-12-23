import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { dialogErrorText } from '../dialog-error';

describe('dialog error text', () => {
  it('API error: field errors, otherwise the description', () => {
    expect(dialogErrorText(new ApiError(400, { errors: { title: ['Too short'] } }))).toBe(
      'Too short',
    );
    expect(dialogErrorText(new ApiError(403))).toBe('You don’t have permission to do this.');
  });
  it('expired session: nothing to show', () => {
    expect(dialogErrorText(new ApiError(401, { code: 'SESSION_EXPIRED' }))).toBeNull();
  });
  it('plain exceptions and other values', () => {
    expect(dialogErrorText(new Error('File is too large'))).toBe('File is too large');
    expect(dialogErrorText('x')).toBe('Couldn’t save. Try again.');
  });
});
