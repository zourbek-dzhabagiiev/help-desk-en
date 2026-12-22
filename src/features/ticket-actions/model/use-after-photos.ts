import { useEffect, useRef, useState } from 'react';
import { previewKind, selectFiles } from '@/entities/ticket/lib/attachments';

export interface PickedPhoto {
  file: File;
  /* Адрес для миниатюры; у не-изображений его нет */
  url: string | null;
}

const revoke = (list: readonly PickedPhoto[]) =>
  list.forEach(p => p.url && URL.revokeObjectURL(p.url));

/* Выбор фото «после»: каждый новый выбор заменяет прежний; адреса миниатюр освобождаются */
export function useAfterPhotos(existing: number) {
  const [picked, setPicked] = useState<PickedPhoto[]>([]);
  const [problems, setProblems] = useState<string[]>([]);
  const latest = useRef(picked);

  useEffect(() => {
    latest.current = picked;
  });
  useEffect(() => () => revoke(latest.current), []);

  const pick = (files: File[]) => {
    const { accepted, problems: rejected } = selectFiles(files, existing);
    revoke(latest.current);
    setPicked(
      accepted.map(file => ({
        file,
        url: previewKind(file.type) === 'image' ? URL.createObjectURL(file) : null,
      })),
    );
    setProblems(rejected);
  };
  return { picked, problems, pick };
}
