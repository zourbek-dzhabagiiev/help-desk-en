import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api';
import { createTicketBody } from '../bodies';
import { uploadAll } from '../upload';

/* config.ts reads location and localStorage on load, which Node lacks */
vi.mock('@/shared/config/api', () => ({
  API_BASE: 'http://test/api/v1',
  AUTH_KEY: 'desk-en.auth',
}));

const blob = new Blob(['x']);

describe('uploadAll', () => {
  it('uploads every file in order and returns no failures', async () => {
    const upload = vi.fn().mockResolvedValue(null);
    const failed = await uploadAll(
      7,
      'before',
      [
        { file: blob, name: 'a.jpg' },
        { file: blob, name: 'b.jpg' },
      ],
      upload,
    );
    expect(failed).toEqual([]);
    expect(upload.mock.calls.map(c => [c[0], c[2], c[3]])).toEqual([
      [7, 'a.jpg', 'before'],
      [7, 'b.jpg', 'before'],
    ]);
  });

  it('one failed file doesn’t stop the rest', async () => {
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(413, { detail: 'The file is too large.' }))
      .mockResolvedValueOnce(null);
    const failed = await uploadAll(
      1,
      'after',
      [
        { file: blob, name: 'big.mp4' },
        { file: blob, name: 'ok.jpg' },
      ],
      upload,
    );
    expect(upload).toHaveBeenCalledTimes(2);
    expect(failed).toEqual(['“big.mp4”: The file is too large.']);
  });

  it('an unknown error gets a generic message', async () => {
    const upload = vi.fn().mockRejectedValue(new Error('boom'));
    const failed = await uploadAll(1, 'before', [{ file: blob, name: 'a.jpg' }], upload);
    expect(failed).toEqual(['“a.jpg”: couldn’t upload']);
  });
});

describe('createTicketBody', () => {
  const base = { title: 'T', description: 'D', location: 3 };

  it('the “Other” category is sent as null', () => {
    expect(createTicketBody({ ...base, category: -1 }).category).toBeNull();
    expect(createTicketBody({ ...base }).category).toBeNull();
    expect(createTicketBody({ ...base, category: 4 }).category).toBe(4);
  });

  it('location details are empty by default', () => {
    expect(createTicketBody(base).location_detail).toBe('');
  });
});
