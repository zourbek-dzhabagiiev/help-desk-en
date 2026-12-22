import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { createTicketBody } from '../mutations/bodies';
import { uploadAll } from '../mutations/upload';

/* config.ts читает location и localStorage при загрузке — в Node их нет */
vi.mock('@/shared/config/api', () => ({ API_BASE: 'http://test/api/v1', AUTH_KEY: 'desk.auth' }));

const blob = new Blob(['x']);

describe('uploadAll', () => {
  it('грузит все файлы по порядку и возвращает пустой список сбоев', async () => {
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

  it('сбой одного файла не останавливает остальные', async () => {
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(413, { detail: 'Файл слишком большой.' }))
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
    expect(failed).toEqual(['«big.mp4»: Файл слишком большой.']);
  });

  it('неизвестная ошибка получает общий текст', async () => {
    const upload = vi.fn().mockRejectedValue(new Error('boom'));
    const failed = await uploadAll(1, 'before', [{ file: blob, name: 'a.jpg' }], upload);
    expect(failed).toEqual(['«a.jpg»: не удалось загрузить']);
  });
});

describe('createTicketBody', () => {
  const base = { title: 'T', description: 'D', location: 3 };

  it('категория «Другое» уходит на сервер как null', () => {
    expect(createTicketBody({ ...base, category: -1 }).category).toBeNull();
    expect(createTicketBody({ ...base }).category).toBeNull();
    expect(createTicketBody({ ...base, category: 4 }).category).toBe(4);
  });

  it('уточнение места по умолчанию пустое', () => {
    expect(createTicketBody(base).location_detail).toBe('');
  });
});
