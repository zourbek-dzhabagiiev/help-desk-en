import { useEffect, useRef, useState } from 'react';
import type { UploadItem } from '@/entities/ticket/api/upload';
import { previewKind, selectFiles } from '@/entities/ticket/lib/attachments';

export interface NewFile {
  key: string;
  file: File;
  /* Адрес миниатюры; у не-изображений его нет */
  url: string | null;
}

const keyOf = (f: File) => `${f.name}-${f.size}-${f.lastModified}`;
const revoke = (f: NewFile) => f.url && URL.revokeObjectURL(f.url);

/* Файлы, приложенные к новой заявке: лимиты общие для заявки, повторный выбор дополняет список,
   адреса миниатюр освобождаются при удалении и при уходе с экрана */
export function useNewFiles() {
  const [files, setFiles] = useState<NewFile[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const latest = useRef(files);
  useEffect(() => {
    latest.current = files;
  });
  useEffect(() => () => latest.current.forEach(revoke), []);

  const add = (picked: File[]) => {
    const fresh = picked.filter(f => !files.some(x => x.key === keyOf(f)));
    const { accepted, problems: rejected } = selectFiles(fresh, files.length);
    setProblems(rejected);
    setFiles([
      ...files,
      ...accepted.map(file => ({
        key: keyOf(file),
        file,
        url: previewKind(file.type) === 'image' ? URL.createObjectURL(file) : null,
      })),
    ]);
  };

  const remove = (key: string) => {
    files.filter(f => f.key === key).forEach(revoke);
    setFiles(files.filter(f => f.key !== key));
    setProblems([]);
  };

  const items: UploadItem[] = files.map(({ file }) => ({ file, name: file.name }));
  return { files, items, problems, add, remove };
}
