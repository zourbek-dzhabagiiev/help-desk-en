import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/shared/config/limits';
import type { Attachment } from '../../model/ticket';
import {
  groupAttachments,
  previewKind,
  selectFiles,
  uploadedText,
  uploadingText,
} from '../attachments';

const att = (id: number, kind: Attachment['kind']): Attachment => ({
  id,
  kind,
  name: `f${id}`,
  size: 1,
  type: 'image/png',
  by: 1,
  at: '',
  dl: '',
  url: '',
});

const png = (name = 'a.png', size = 1000) => ({ name, type: 'image/png', size });

describe('группы файлов', () => {
  it('идут в порядке «до», «после», документы; пустые пропускаются', () => {
    const groups = groupAttachments([att(1, 'extra'), att(2, 'before'), att(3, 'extra')]);
    expect(groups.map(g => [g.kind, g.items.map(a => a.id)])).toEqual([
      ['before', [2]],
      ['extra', [1, 3]],
    ]);
    expect(groups[0]?.label).toBe('Фото «до»');
  });
  it('без файлов групп нет', () => expect(groupAttachments([])).toEqual([]));
});

describe('вид миниатюры', () => {
  it.each([
    ['image/jpeg', 'image'],
    ['image/heic', 'other'],
    ['video/mp4', 'video'],
    ['application/pdf', 'pdf'],
    ['text/plain', 'other'],
  ])('%s → %s', (type, kind) => expect(previewKind(type)).toBe(kind));
});

describe('отбор файлов для загрузки', () => {
  it('подходящие принимаются, неподходящие дают понятное сообщение', () => {
    const { accepted, problems } = selectFiles([png(), { name: 'x.exe', type: 'a/b', size: 1 }], 0);
    expect(accepted).toHaveLength(1);
    expect(problems).toEqual([expect.stringContaining('«x.exe»')]);
  });
  it('слишком большое фото отклоняется', () => {
    const { accepted, problems } = selectFiles([png('big.png', LIMITS.imageBytes + 1)], 0);
    expect(accepted).toEqual([]);
    expect(problems[0]).toContain('больше 10 МБ');
  });
  it('видео может быть крупнее фото', () => {
    const video = { name: 'v.mp4', type: 'video/mp4', size: LIMITS.imageBytes + 1 };
    expect(selectFiles([video], 0).accepted).toHaveLength(1);
  });
  it('учитывает уже прикреплённые и останавливается на лимите', () => {
    const files = [png('1.png'), png('2.png'), png('3.png')];
    const { accepted, problems } = selectFiles(files, LIMITS.maxFilesPerTicket - 2);
    expect(accepted.map(f => f.name)).toEqual(['1.png', '2.png']);
    expect(problems).toEqual([`Не больше ${LIMITS.maxFilesPerTicket} файлов в заявке.`]);
  });
});

describe('подписи загрузки', () => {
  it('склоняются по числу', () => {
    expect(uploadingText(1)).toBe('Загружаем 1 файл…');
    expect(uploadingText(3)).toBe('Загружаем 3 файла…');
    expect(uploadedText(1)).toBe('1 файл добавлен');
    expect(uploadedText(5)).toBe('5 файлов добавлено');
  });
});
