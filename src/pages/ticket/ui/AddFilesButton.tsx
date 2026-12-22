import { Icon } from '@/shared/ui/Icon';
import { ATTACHMENT_KIND, type AttachmentKind } from '@/shared/config/tickets';
import { ACCEPT } from '@/entities/ticket/lib/files';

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
