import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/shared/config';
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

describe('file groups', () => {
  it('go before, after, documents; empty ones are skipped', () => {
    const groups = groupAttachments([att(1, 'extra'), att(2, 'before'), att(3, 'extra')]);
    expect(groups.map(g => [g.kind, g.items.map(a => a.id)])).toEqual([
      ['before', [2]],
      ['extra', [1, 3]],
    ]);
    expect(groups[0]?.label).toBe('Before photos');
  });
  it('no files means no groups', () => expect(groupAttachments([])).toEqual([]));
});

describe('thumbnail kind', () => {
  it.each([
    ['image/jpeg', 'image'],
    ['image/heic', 'other'],
    ['video/mp4', 'video'],
    ['application/pdf', 'pdf'],
    ['text/plain', 'other'],
  ])('%s → %s', (type, kind) => expect(previewKind(type)).toBe(kind));
});

describe('selecting files to upload', () => {
  it('valid files are accepted, invalid ones get a clear message', () => {
    const { accepted, problems } = selectFiles([png(), { name: 'x.exe', type: 'a/b', size: 1 }], 0);
    expect(accepted).toHaveLength(1);
    expect(problems).toEqual([expect.stringContaining('“x.exe”')]);
  });
  it('an oversized photo is rejected', () => {
    const { accepted, problems } = selectFiles([png('big.png', LIMITS.imageBytes + 1)], 0);
    expect(accepted).toEqual([]);
    expect(problems[0]).toContain('larger than 10 MB');
  });
  it('a video can be larger than a photo', () => {
    const video = { name: 'v.mp4', type: 'video/mp4', size: LIMITS.imageBytes + 1 };
    expect(selectFiles([video], 0).accepted).toHaveLength(1);
  });
  it('counts existing attachments and stops at the limit', () => {
    const files = [png('1.png'), png('2.png'), png('3.png')];
    const { accepted, problems } = selectFiles(files, LIMITS.maxFilesPerTicket - 2);
    expect(accepted.map(f => f.name)).toEqual(['1.png', '2.png']);
    expect(problems).toEqual([`No more than ${LIMITS.maxFilesPerTicket} files per ticket.`]);
  });
});

describe('upload labels', () => {
  it('pluralize by count', () => {
    expect(uploadingText(1)).toBe('Uploading 1 file…');
    expect(uploadingText(3)).toBe('Uploading 3 files…');
    expect(uploadedText(1)).toBe('1 file added');
    expect(uploadedText(5)).toBe('5 files added');
  });
});
