import { Icon } from '@/shared/ui/Icon';
import type { IconName } from '@/shared/ui/icon-names';
import { useFailToast } from '@/shared/ui/use-fail-toast';
import { firstName, formatFileSize } from '@/shared/lib/format/format';
import type { Attachment } from '@/entities/ticket/model/ticket';
import type { User } from '@/shared/auth/user';
import { useAttachmentUrl, useLoadAttachment } from '@/state/queries/attachments';
import { previewKind, type PreviewKind } from '@/entities/ticket/lib/attachments';
import { saveUrl } from './save-url';

const FALLBACK_ICON: Record<PreviewKind, IconName> = {
  image: 'image',
  video: 'video',
  pdf: 'file-text',
  other: 'image',
};

interface FileTileProps {
  file: Attachment;
  author: User | undefined;
}

export function FileTile({ file, author }: FileTileProps) {
  const failToast = useFailToast();
  const kind = previewKind(file.type);
  const load = useLoadAttachment();
  const thumb = useAttachmentUrl(file.dl, kind === 'image' && !file.url);
  const src = file.url || thumb.data;

  const download = async () => {
    try {
      saveUrl(await load(file.dl), file.name);
    } catch (error) {
      failToast(error);
    }
  };

  return (
    <button
      type="button"
      className="file"
      title={`Скачать ${file.name}`}
      onClick={() => void download()}
    >
      <div className="th">
        {src ? <img src={src} alt={file.name} /> : <Icon name={FALLBACK_ICON[kind]} size="l" />}
      </div>
      <span className="fn">{file.name}</span>
      <span className="muted">
        {formatFileSize(file.size)}, {firstName(author)}
      </span>
    </button>
  );
}
