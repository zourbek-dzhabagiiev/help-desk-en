import { useEffect, useRef, useState } from 'react';
import { type UploadItem, previewKind, selectFiles } from '@/entities/ticket';

export interface NewFile {
  key: string;
  file: File;
  /* Thumbnail URL; non-images don’t have one */
  url: string | null;
}

const keyOf = (f: File) => `${f.name}-${f.size}-${f.lastModified}`;
const revoke = (f: NewFile) => f.url && URL.revokeObjectURL(f.url);

/* Files attached to a new ticket: the limits apply to the whole ticket, picking again adds to the list,
   thumbnail URLs are released on removal and when leaving the screen */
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
