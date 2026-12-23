import { useEffect, useRef, useState } from 'react';
import { previewKind, selectFiles } from '@/entities/ticket';

export interface PickedPhoto {
  file: File;
  /* Thumbnail URL; non-images have none */
  url: string | null;
}

const revoke = (list: readonly PickedPhoto[]) =>
  list.forEach(p => p.url && URL.revokeObjectURL(p.url));

/* Picking after photos: each pick replaces the previous one and revokes its thumbnail URLs */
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
