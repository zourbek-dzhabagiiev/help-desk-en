import { Icon } from '@/components/Icon';
import { ATTACHMENT_KIND, type AttachmentKind } from '@/domain/constants/tickets';
import { ACCEPT } from '@/domain/files';

interface AddFilesButtonProps {
  kind: AttachmentKind;
  busy: boolean;
  onFiles: (files: File[]) => void;
}

export function AddFilesButton({ kind, busy, onFiles }: AddFilesButtonProps) {
  return (
    <label className="btn sm">
      <Icon name="paperclip" size="s" />
      Добавить: {ATTACHMENT_KIND[kind].toLowerCase()}
      <input
        type="file"
        accept={ACCEPT}
        multiple
        className="sr-only"
        disabled={busy}
        onChange={e => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = '';
        }}
      />
    </label>
  );
}
